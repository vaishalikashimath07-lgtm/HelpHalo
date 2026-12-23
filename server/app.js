import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  hashIdentityProof,
  initializeUserRecords,
  maskIdentityProof,
  normalizeMobile,
} from './db.js';

const MAX_BODY_BYTES = 64 * 1024;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function formatUser(row) {
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile_display,
    idType: row.id_type,
    idNumberMasked: row.id_number_masked,
  };
}

function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);

  db.prepare(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, now.toISOString(), expires.toISOString());

  return token;
}

function getAuthenticatedUser(db, req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  const session = db
    .prepare(
      `SELECT s.token, s.expires_at, u.id, u.name, u.mobile_display, u.id_type, u.id_number_masked
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  if (!session) {
    return null;
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }

  return {
    token: session.token,
    user: formatUser(session),
  };
}

function getSafetySnapshot(db, userId) {
  const stateRow = db
    .prepare(
      `SELECT sos_active, instant_alerts, share_location, trusted_contacts_notified,
              last_lat, last_lng, location_label, updated_at
       FROM safety_state WHERE user_id = ?`
    )
    .get(userId);

  const contacts = db
    .prepare(
      `SELECT id, name, relation, mobile, created_at
       FROM trusted_contacts WHERE user_id = ?
       ORDER BY id ASC`
    )
    .all(userId);

  const recentAlerts = db
    .prepare(
      `SELECT id, type, message, lat, lng, created_at
       FROM alerts_log WHERE user_id = ?
       ORDER BY id DESC LIMIT 6`
    )
    .all(userId);

  return {
    state: {
      sosActive: Boolean(stateRow?.sos_active),
      instantAlerts: Boolean(stateRow?.instant_alerts),
      shareLocation: Boolean(stateRow?.share_location),
      trustedContacts: Boolean(stateRow?.trusted_contacts_notified),
      lastLat: stateRow?.last_lat ?? null,
      lastLng: stateRow?.last_lng ?? null,
      locationLabel: stateRow?.location_label ?? null,
      updatedAt: stateRow?.updated_at ?? new Date().toISOString(),
    },
    contacts,
    recentAlerts,
  };
}

function appendAlertLog(db, userId, type, message, lat = null, lng = null) {
  db.prepare(
    `INSERT INTO alerts_log (user_id, type, message, lat, lng, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, type, message, lat, lng, new Date().toISOString());
}

function serveStaticAsset(distDir, pathname, res) {
  if (!distDir || !fs.existsSync(distDir)) {
    return false;
  }

  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(distDir, `.${safePath}`);
  if (!resolved.startsWith(path.resolve(distDir))) {
    return false;
  }

  let targetFile = resolved;
  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    targetFile = path.join(distDir, 'index.html');
  }

  if (!fs.existsSync(targetFile)) {
    return false;
  }

  const ext = path.extname(targetFile).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(targetFile).pipe(res);
  return true;
}

export function createRequestHandler(db, options = {}) {
  const distDir = options.distDir || path.resolve(process.cwd(), 'dist');

  return async function handleRequest(req, res) {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      });
      res.end();
      return;
    }

    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = url.pathname;

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, {
          ok: true,
          service: 'helphalo-api',
          database: 'sqlite',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (pathname === '/api/auth/demo' && req.method === 'POST') {
        const demoUser = db
          .prepare('SELECT * FROM users WHERE mobile_normalized = ?')
          .get('9876543210');

        const token = createSession(db, demoUser.id);
        sendJson(res, 200, { token, user: formatUser(demoUser) });
        return;
      }

      if (pathname === '/api/auth/login' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const mobileDisplay = String(body.mobile || '').trim();
        const digitsOnly = mobileDisplay.replace(/\D/g, '');
        const idType = String(body.idType || '').trim();
        const idNumber = String(body.idNumber || '').trim();

        if (digitsOnly.length < 10 || digitsOnly.length > 15) {
          sendJson(res, 400, { error: 'Please enter a valid 10-digit mobile number.' });
          return;
        }

        if (!idType || idNumber.length < 4) {
          sendJson(res, 400, {
            error: 'Please enter a valid identity proof type and number.',
          });
          return;
        }

        const mobileNormalized = normalizeMobile(mobileDisplay);
        const proofHash = hashIdentityProof(idType, idNumber);
        const existingUser = db
          .prepare('SELECT * FROM users WHERE mobile_normalized = ?')
          .get(mobileNormalized);

        let userRow = existingUser;

        if (existingUser) {
          if (existingUser.id_hash !== proofHash) {
            sendJson(res, 401, {
              error: 'Identity proof does not match our records for this mobile number.',
            });
            return;
          }
        } else {
          const now = new Date().toISOString();
          const maskedMobile = `••••• ${digitsOnly.slice(-4)}`;
          const displayName =
            typeof body.name === 'string' && body.name.trim()
              ? body.name.trim()
              : maskedMobile;

          const insertResult = db
            .prepare(
              `INSERT INTO users (name, mobile_normalized, mobile_display, id_type, id_number_masked, id_hash, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)`
            )
            .run(
              displayName,
              mobileNormalized,
              mobileDisplay,
              idType,
              maskIdentityProof(idNumber),
              proofHash,
              now
            );

          const newUserId = Number(insertResult.lastInsertRowid);
          initializeUserRecords(db, newUserId, false);
          userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(newUserId);
        }

        const token = createSession(db, userRow.id);
        sendJson(res, 200, { token, user: formatUser(userRow) });
        return;
      }

      if (pathname.startsWith('/api/')) {
        const auth = getAuthenticatedUser(db, req);
        if (!auth) {
          sendJson(res, 401, { error: 'Authentication required. Please sign in.' });
          return;
        }

        if (pathname === '/api/auth/me' && req.method === 'GET') {
          sendJson(res, 200, { user: auth.user });
          return;
        }

        if (pathname === '/api/auth/logout' && req.method === 'POST') {
          db.prepare('DELETE FROM sessions WHERE token = ?').run(auth.token);
          sendJson(res, 200, { ok: true });
          return;
        }

        if (pathname === '/api/safety/state' && req.method === 'GET') {
          sendJson(res, 200, getSafetySnapshot(db, auth.user.id));
          return;
        }

        if (pathname === '/api/safety/sos' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const active = Boolean(body.active);
          const lat = typeof body.lat === 'number' ? body.lat : null;
          const lng = typeof body.lng === 'number' ? body.lng : null;
          const locationLabel =
            typeof body.locationLabel === 'string' && body.locationLabel.trim()
              ? body.locationLabel.trim()
              : null;

          const now = new Date().toISOString();
          const nextFlag = active ? 1 : 0;
          db.prepare(
            `UPDATE safety_state
             SET sos_active = ?,
                 instant_alerts = ?,
                 share_location = ?,
                 trusted_contacts_notified = ?,
                 last_lat = COALESCE(?, last_lat),
                 last_lng = COALESCE(?, last_lng),
                 location_label = COALESCE(?, location_label),
                 updated_at = ?
             WHERE user_id = ?`
          ).run(
            nextFlag,
            nextFlag,
            nextFlag,
            nextFlag,
            lat,
            lng,
            locationLabel,
            now,
            auth.user.id
          );

          const contactsCount = db
            .prepare('SELECT COUNT(*) AS count FROM trusted_contacts WHERE user_id = ?')
            .get(auth.user.id).count;

          appendAlertLog(
            db,
            auth.user.id,
            active ? 'SOS_TRIGGERED' : 'SOS_CANCELLED',
            active
              ? `Emergency SOS initiated: Instant Alerts armed, live location sharing active, and ${contactsCount} trusted contact${contactsCount === 1 ? '' : 's'} notified.`
              : 'Emergency SOS stood down. All protection modules returned to standby.',
            lat,
            lng
          );

          sendJson(res, 200, getSafetySnapshot(db, auth.user.id));
          return;
        }

        if (pathname === '/api/safety/actions' && req.method === 'PATCH') {
          const body = await readJsonBody(req);
          const current = getSafetySnapshot(db, auth.user.id).state;

          const nextInstantAlerts =
            typeof body.instantAlerts === 'boolean'
              ? body.instantAlerts
              : current.instantAlerts;
          const nextShareLocation =
            typeof body.shareLocation === 'boolean'
              ? body.shareLocation
              : current.shareLocation;
          const nextTrustedContacts =
            typeof body.trustedContacts === 'boolean'
              ? body.trustedContacts
              : current.trustedContacts;

          const lat = typeof body.lat === 'number' ? body.lat : null;
          const lng = typeof body.lng === 'number' ? body.lng : null;
          const locationLabel =
            typeof body.locationLabel === 'string' && body.locationLabel.trim()
              ? body.locationLabel.trim()
              : null;

          db.prepare(
            `UPDATE safety_state
             SET instant_alerts = ?,
                 share_location = ?,
                 trusted_contacts_notified = ?,
                 last_lat = COALESCE(?, last_lat),
                 last_lng = COALESCE(?, last_lng),
                 location_label = COALESCE(?, location_label),
                 updated_at = ?
             WHERE user_id = ?`
          ).run(
            nextInstantAlerts ? 1 : 0,
            nextShareLocation ? 1 : 0,
            nextTrustedContacts ? 1 : 0,
            lat,
            lng,
            locationLabel,
            new Date().toISOString(),
            auth.user.id
          );

          if (nextInstantAlerts !== current.instantAlerts) {
            appendAlertLog(
              db,
              auth.user.id,
              'INSTANT_ALERT',
              nextInstantAlerts
                ? 'Instant Alerts channel armed for priority dispatch.'
                : 'Instant Alerts returned to standby.'
            );
          }

          if (nextShareLocation !== current.shareLocation) {
            appendAlertLog(
              db,
              auth.user.id,
              'LOCATION_SHARED',
              nextShareLocation
                ? 'Live location sharing enabled.'
                : 'Live location sharing paused.',
              lat,
              lng
            );
          }

          if (nextTrustedContacts !== current.trustedContacts) {
            const count = db
              .prepare('SELECT COUNT(*) AS count FROM trusted_contacts WHERE user_id = ?')
              .get(auth.user.id).count;
            appendAlertLog(
              db,
              auth.user.id,
              'CONTACTS_NOTIFIED',
              nextTrustedContacts
                ? `Safety check-in dispatched to ${count} trusted contact${count === 1 ? '' : 's'}.`
                : 'Trusted circle notification cleared.'
            );
          }

          sendJson(res, 200, getSafetySnapshot(db, auth.user.id));
          return;
        }

        if (pathname === '/api/contacts' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const name = String(body.name || '').trim();
          const relation = String(body.relation || 'Trusted Ally').trim();
          const mobile = String(body.mobile || '').trim();

          if (name.length < 2) {
            sendJson(res, 400, { error: 'Contact name must be at least 2 characters.' });
            return;
          }

          if (mobile.replace(/\D/g, '').length < 10) {
            sendJson(res, 400, { error: 'Please enter a valid 10-digit contact number.' });
            return;
          }

          db.prepare(
            `INSERT INTO trusted_contacts (user_id, name, relation, mobile, created_at)
             VALUES (?, ?, ?, ?, ?)`
          ).run(auth.user.id, name, relation, mobile, new Date().toISOString());

          appendAlertLog(
            db,
            auth.user.id,
            'CONTACT_ADDED',
            `Added ${name} (${relation}) to your trusted safety circle.`
          );

          sendJson(res, 201, getSafetySnapshot(db, auth.user.id));
          return;
        }

        const deleteContactMatch = pathname.match(/^\/api\/contacts\/(\d+)$/);
        if (deleteContactMatch && req.method === 'DELETE') {
          const contactId = Number(deleteContactMatch[1]);
          const existing = db
            .prepare('SELECT id, name FROM trusted_contacts WHERE id = ? AND user_id = ?')
            .get(contactId, auth.user.id);

          if (!existing) {
            sendJson(res, 404, { error: 'Trusted contact not found.' });
            return;
          }

          db.prepare('DELETE FROM trusted_contacts WHERE id = ? AND user_id = ?').run(
            contactId,
            auth.user.id
          );

          appendAlertLog(
            db,
            auth.user.id,
            'CONTACT_REMOVED',
            `Removed ${existing.name} from your trusted safety circle.`
          );

          sendJson(res, 200, getSafetySnapshot(db, auth.user.id));
          return;
        }

        sendJson(res, 404, { error: 'API route not found.' });
        return;
      }

      if (serveStaticAsset(distDir, pathname, res)) {
        return;
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (error) {
      const status =
        error.message === 'Invalid JSON payload' || error.message === 'Request body too large'
          ? 400
          : 500;
      sendJson(res, status, { error: error.message || 'Internal server error' });
    }
  };
}
