import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'server', 'data');

export function hashIdentityProof(idType, idNumber) {
  const normalized = `${String(idType).trim().toLowerCase()}:${String(idNumber)
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')}`;
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function maskIdentityProof(idNumber) {
  const cleaned = String(idNumber).trim();
  if (cleaned.length <= 4) {
    return '••••';
  }
  return `${'•'.repeat(Math.max(4, cleaned.length - 4))}${cleaned.slice(-4)}`;
}

export function normalizeMobile(mobile) {
  const digits = String(mobile).replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function createDatabase(dbFilePath = path.join(DEFAULT_DATA_DIR, 'helphalo.db')) {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const db = new DatabaseSync(dbFilePath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile_normalized TEXT NOT NULL UNIQUE,
      mobile_display TEXT NOT NULL,
      id_type TEXT NOT NULL,
      id_number_masked TEXT NOT NULL,
      id_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS safety_state (
      user_id INTEGER PRIMARY KEY,
      sos_active INTEGER NOT NULL DEFAULT 0,
      instant_alerts INTEGER NOT NULL DEFAULT 0,
      share_location INTEGER NOT NULL DEFAULT 0,
      trusted_contacts_notified INTEGER NOT NULL DEFAULT 0,
      last_lat REAL,
      last_lng REAL,
      location_label TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS trusted_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      mobile TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS alerts_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      lat REAL,
      lng REAL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedDemoUser(db);
  return db;
}

function seedDemoUser(db) {
  const demoMobile = '9876543210';
  const existing = db
    .prepare('SELECT id FROM users WHERE mobile_normalized = ?')
    .get(demoMobile);

  if (existing) {
    return existing.id;
  }

  const now = new Date().toISOString();
  const idType = 'Aadhaar Card';
  const idNumber = 'XXXX-XXXX-4321';

  const result = db
    .prepare(
      `INSERT INTO users (name, mobile_normalized, mobile_display, id_type, id_number_masked, id_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'Vaishali',
      demoMobile,
      '+91 98765 43210',
      idType,
      maskIdentityProof(idNumber),
      hashIdentityProof(idType, idNumber),
      now
    );

  const userId = Number(result.lastInsertRowid);
  initializeUserRecords(db, userId, true);
  return userId;
}

export function initializeUserRecords(db, userId, withStarterContacts = false) {
  const now = new Date().toISOString();

  db.prepare(
    `INSERT OR IGNORE INTO safety_state (
      user_id, sos_active, instant_alerts, share_location, trusted_contacts_notified,
      last_lat, last_lng, location_label, updated_at
    ) VALUES (?, 0, 0, 0, 0, NULL, NULL, NULL, ?)`
  ).run(userId, now);

  if (withStarterContacts) {
    const contactsCount = db
      .prepare('SELECT COUNT(*) AS count FROM trusted_contacts WHERE user_id = ?')
      .get(userId);

    if (contactsCount.count === 0) {
      const insertContact = db.prepare(
        `INSERT INTO trusted_contacts (user_id, name, relation, mobile, created_at)
         VALUES (?, ?, ?, ?, ?)`
      );
      insertContact.run(userId, 'Aarav Sharma', 'Brother', '+91 98111 22334', now);
      insertContact.run(userId, 'Meera Nair', 'Mother', '+91 98222 33445', now);
      insertContact.run(userId, 'Rohan Verma', 'Emergency Ally', '+91 98333 44556', now);
    }
  }
}
