const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const TOKEN_STORAGE_KEY = 'helphalo_token';
const STATIC_STORE_KEY = 'helphalo_static_store_v1';

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

function loadStaticStore() {
  try {
    const raw = window.localStorage.getItem(STATIC_STORE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore corrupt local storage and reset cleanly.
  }

  return {
    users: {
      '9876543210': {
        id: 1,
        name: 'Vaishali',
        mobile: '+91 98765 43210',
        idType: 'Aadhaar Card',
        idNumber: 'XXXX-XXXX-4321',
        idNumberMasked: '•••••••••4321',
        state: {
          sosActive: false,
          instantAlerts: false,
          shareLocation: false,
          trustedContacts: false,
          lastLat: null,
          lastLng: null,
          locationLabel: null,
          updatedAt: new Date().toISOString(),
        },
        contacts: [
          { id: 1, name: 'Aarav Sharma', relation: 'Brother', mobile: '+91 98111 22334' },
          { id: 2, name: 'Meera Nair', relation: 'Mother', mobile: '+91 98222 33445' },
          { id: 3, name: 'Rohan Verma', relation: 'Emergency Ally', mobile: '+91 98333 44556' },
        ],
        recentAlerts: [],
      },
    },
    nextContactId: 4,
    nextAlertId: 1,
  };
}

function saveStaticStore(store) {
  window.localStorage.setItem(STATIC_STORE_KEY, JSON.stringify(store));
}

function maskId(idNumber) {
  const cleaned = String(idNumber).trim();
  if (cleaned.length <= 4) return '••••';
  return `${'•'.repeat(Math.max(4, cleaned.length - 4))}${cleaned.slice(-4)}`;
}

function normalizeMobileDigits(mobile) {
  const digits = String(mobile).replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function getStaticUserByToken(store) {
  const token = getStoredToken();
  if (!token || !token.startsWith('static:')) return null;
  const mobileKey = token.slice(7);
  return store.users[mobileKey] || null;
}

function appendStaticAlert(store, record, type, message, lat = null, lng = null) {
  record.recentAlerts.unshift({
    id: store.nextAlertId++,
    type,
    message,
    lat,
    lng,
    created_at: new Date().toISOString(),
  });
  record.recentAlerts = record.recentAlerts.slice(0, 6);
}

function snapshotFromRecord(record) {
  return {
    state: { ...record.state },
    contacts: [...record.contacts],
    recentAlerts: [...record.recentAlerts],
  };
}

function handleStaticFallback(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const store = loadStaticStore();

  if (path === '/api/auth/demo' && method === 'POST') {
    const demo = store.users['9876543210'];
    saveStaticStore(store);
    return {
      token: 'static:9876543210',
      user: {
        id: demo.id,
        name: demo.name,
        mobile: demo.mobile,
        idType: demo.idType,
        idNumberMasked: demo.idNumberMasked,
      },
    };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const mobileDisplay = String(body.mobile || '').trim();
    const digits = mobileDisplay.replace(/\D/g, '');
    const idType = String(body.idType || '').trim();
    const idNumber = String(body.idNumber || '').trim();

    if (digits.length < 10 || digits.length > 15) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }
    if (!idType || idNumber.length < 4) {
      throw new Error('Please enter a valid identity proof type and number.');
    }

    const key = normalizeMobileDigits(mobileDisplay);
    let record = store.users[key];
    if (record) {
      const expected = `${record.idType}:${record.idNumber}`.toUpperCase();
      const incoming = `${idType}:${idNumber}`.toUpperCase();
      if (expected !== incoming) {
        throw new Error('Identity proof does not match our records for this mobile number.');
      }
    } else {
      record = {
        id: Object.keys(store.users).length + 1,
        name: `••••• ${digits.slice(-4)}`,
        mobile: mobileDisplay,
        idType,
        idNumber,
        idNumberMasked: maskId(idNumber),
        state: {
          sosActive: false,
          instantAlerts: false,
          shareLocation: false,
          trustedContacts: false,
          lastLat: null,
          lastLng: null,
          locationLabel: null,
          updatedAt: new Date().toISOString(),
        },
        contacts: [],
        recentAlerts: [],
      };
      store.users[key] = record;
    }

    saveStaticStore(store);
    return {
      token: `static:${key}`,
      user: {
        id: record.id,
        name: record.name,
        mobile: record.mobile,
        idType: record.idType,
        idNumberMasked: record.idNumberMasked,
      },
    };
  }

  const record = getStaticUserByToken(store);
  if (!record) {
    setStoredToken(null);
    throw new Error('Authentication required. Please sign in.');
  }

  if (path === '/api/auth/me' && method === 'GET') {
    return {
      user: {
        id: record.id,
        name: record.name,
        mobile: record.mobile,
        idType: record.idType,
        idNumberMasked: record.idNumberMasked,
      },
    };
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return { ok: true };
  }

  if (path === '/api/safety/state' && method === 'GET') {
    return snapshotFromRecord(record);
  }

  if (path === '/api/safety/sos' && method === 'POST') {
    const active = Boolean(body.active);
    record.state.sosActive = active;
    record.state.instantAlerts = active;
    record.state.shareLocation = active;
    record.state.trustedContacts = active;
    if (typeof body.lat === 'number') record.state.lastLat = body.lat;
    if (typeof body.lng === 'number') record.state.lastLng = body.lng;
    record.state.updatedAt = new Date().toISOString();

    const count = record.contacts.length;
    appendStaticAlert(
      store,
      record,
      active ? 'SOS_TRIGGERED' : 'SOS_CANCELLED',
      active
        ? `Emergency SOS initiated: Instant Alerts armed, live location sharing active, and ${count} trusted contact${count === 1 ? '' : 's'} notified.`
        : 'Emergency SOS stood down. All protection modules returned to standby.',
      body.lat ?? null,
      body.lng ?? null
    );
    saveStaticStore(store);
    return snapshotFromRecord(record);
  }

  if (path === '/api/safety/actions' && method === 'PATCH') {
    if (typeof body.instantAlerts === 'boolean') {
      record.state.instantAlerts = body.instantAlerts;
      appendStaticAlert(
        store,
        record,
        'INSTANT_ALERT',
        body.instantAlerts
          ? 'Instant Alerts channel armed for priority dispatch.'
          : 'Instant Alerts returned to standby.'
      );
    }
    if (typeof body.shareLocation === 'boolean') {
      record.state.shareLocation = body.shareLocation;
      if (typeof body.lat === 'number') record.state.lastLat = body.lat;
      if (typeof body.lng === 'number') record.state.lastLng = body.lng;
      appendStaticAlert(
        store,
        record,
        'LOCATION_SHARED',
        body.shareLocation ? 'Live location sharing enabled.' : 'Live location sharing paused.',
        body.lat ?? null,
        body.lng ?? null
      );
    }
    if (typeof body.trustedContacts === 'boolean') {
      record.state.trustedContacts = body.trustedContacts;
      const count = record.contacts.length;
      appendStaticAlert(
        store,
        record,
        'CONTACTS_NOTIFIED',
        body.trustedContacts
          ? `Safety check-in dispatched to ${count} trusted contact${count === 1 ? '' : 's'}.`
          : 'Trusted circle notification cleared.'
      );
    }
    record.state.updatedAt = new Date().toISOString();
    saveStaticStore(store);
    return snapshotFromRecord(record);
  }

  if (path === '/api/contacts' && method === 'POST') {
    const contactName = String(body.name || '').trim();
    const relation = String(body.relation || 'Trusted Ally').trim();
    const contactMobile = String(body.mobile || '').trim();
    if (contactName.length < 2) {
      throw new Error('Contact name must be at least 2 characters.');
    }
    if (contactMobile.replace(/\D/g, '').length < 10) {
      throw new Error('Please enter a valid 10-digit contact number.');
    }
    record.contacts.push({
      id: store.nextContactId++,
      name: contactName,
      relation,
      mobile: contactMobile,
    });
    appendStaticAlert(
      store,
      record,
      'CONTACT_ADDED',
      `Added ${contactName} (${relation}) to your trusted safety circle.`
    );
    saveStaticStore(store);
    return snapshotFromRecord(record);
  }

  const deleteMatch = path.match(/^\/api\/contacts\/(\d+)$/);
  if (deleteMatch && method === 'DELETE') {
    const targetId = Number(deleteMatch[1]);
    const existing = record.contacts.find((c) => c.id === targetId);
    if (!existing) {
      throw new Error('Trusted contact not found.');
    }
    record.contacts = record.contacts.filter((c) => c.id !== targetId);
    appendStaticAlert(
      store,
      record,
      'CONTACT_REMOVED',
      `Removed ${existing.name} from your trusted safety circle.`
    );
    saveStaticStore(store);
    return snapshotFromRecord(record);
  }

  throw new Error('Unsupported offline operation.');
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  if (token && token.startsWith('static:') && !API_BASE) {
    return handleStaticFallback(path, options);
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the HelpHalo backend. Start the server with "npm run dev:all" or "npm run server".'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  // Static CDN deployments (like GitHub Pages) return non-JSON 404/405 for /api routes.
  if (!API_BASE && !isJson && (response.status === 404 || response.status === 405)) {
    return handleStaticFallback(path, options);
  }

  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!response.ok) {
    if (response.status === 401) {
      setStoredToken(null);
    }
    throw new Error(
      data.error ||
        (response.status >= 500
          ? 'HelpHalo backend server error. Check that the API server is running.'
          : 'Request failed. Please try again.')
    );
  }

  return data;
}

export const authApi = {
  async login({ mobile, idType, idNumber }) {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobile, idType, idNumber }),
    });
    setStoredToken(data.token);
    return data.user;
  },

  async demoLogin() {
    const data = await apiRequest('/api/auth/demo', {
      method: 'POST',
    });
    setStoredToken(data.token);
    return data.user;
  },

  async me() {
    const data = await apiRequest('/api/auth/me');
    return data.user;
  },

  async logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken(null);
    }
  },
};

export const safetyApi = {
  getState() {
    return apiRequest('/api/safety/state');
  },

  toggleSos({ active, lat, lng, locationLabel }) {
    return apiRequest('/api/safety/sos', {
      method: 'POST',
      body: JSON.stringify({ active, lat, lng, locationLabel }),
    });
  },

  updateActions(payload) {
    return apiRequest('/api/safety/actions', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  addContact({ name, relation, mobile }) {
    return apiRequest('/api/contacts', {
      method: 'POST',
      body: JSON.stringify({ name, relation, mobile }),
    });
  },

  deleteContact(contactId) {
    return apiRequest(`/api/contacts/${contactId}`, {
      method: 'DELETE',
    });
  },
};
