import { useEffect, useState } from 'react';
import { BellRing, MapPin, ShieldCheck, Users } from 'lucide-react';
import Navbar from './components/Navbar';
import GuardianMascot from './components/GuardianMascot';
import SosButton from './components/SosButton';
import QuickActionCard from './components/QuickActionCard';
import SafetyStatus from './components/SafetyStatus';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import { authApi, getStoredToken, safetyApi } from './lib/api';

const DEFAULT_SAFETY_STATE = {
  sosActive: false,
  instantAlerts: false,
  shareLocation: false,
  trustedContacts: false,
  lastLat: null,
  lastLng: null,
  locationLabel: null,
};

function readCurrentPosition() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 60000 }
    );
  });
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()));
  const [safetyState, setSafetyState] = useState(DEFAULT_SAFETY_STATE);
  const [contacts, setContacts] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [sosLoading, setSosLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState('');
  const [syncError, setSyncError] = useState('');

  const applySnapshot = (snapshot) => {
    if (snapshot?.state) {
      setSafetyState(snapshot.state);
    }
    if (Array.isArray(snapshot?.contacts)) {
      setContacts(snapshot.contacts);
    }
    if (Array.isArray(snapshot?.recentAlerts)) {
      setRecentAlerts(snapshot.recentAlerts);
    }
  };

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      return undefined;
    }

    authApi
      .me()
      .then((authenticatedUser) => {
        if (active) {
          setUser(authenticatedUser);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setAuthChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let active = true;
    safetyApi
      .getState()
      .then((snapshot) => {
        if (active) {
          setSyncError('');
          applySnapshot(snapshot);
        }
      })
      .catch((err) => {
        if (active) {
          setSyncError(err.message || 'Unable to sync safety status.');
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleToggleSos = async () => {
    const nextActive = !safetyState.sosActive;
    setSosLoading(true);
    setSyncError('');
    try {
      const coords = nextActive ? await readCurrentPosition() : null;
      const snapshot = await safetyApi.toggleSos({
        active: nextActive,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      applySnapshot(snapshot);
    } catch (err) {
      setSyncError(err.message || 'Unable to update SOS status.');
    } finally {
      setSosLoading(false);
    }
  };

  const toggleAction = async (key) => {
    const nextValue = !safetyState[key];
    setActionLoading(key);
    setSyncError('');
    try {
      const coords =
        key === 'shareLocation' && nextValue ? await readCurrentPosition() : null;
      const snapshot = await safetyApi.updateActions({
        [key]: nextValue,
        lat: coords?.lat,
        lng: coords?.lng,
      });
      applySnapshot(snapshot);
    } catch (err) {
      setSyncError(err.message || 'Unable to update action.');
    } finally {
      setActionLoading('');
    }
  };

  const handleAddContact = async (contact) => {
    setSyncError('');
    const snapshot = await safetyApi.addContact(contact);
    applySnapshot(snapshot);
  };

  const handleDeleteContact = async (contactId) => {
    setSyncError('');
    try {
      const snapshot = await safetyApi.deleteContact(contactId);
      applySnapshot(snapshot);
    } catch (err) {
      setSyncError(err.message || 'Unable to remove contact.');
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    setUser(null);
    setSafetyState(DEFAULT_SAFETY_STATE);
    setContacts([]);
    setRecentAlerts([]);
    setSyncError('');
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] text-sm text-zinc-400">
        Restoring your HelpHalo session...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  const quickActions = [
    {
      key: 'instantAlerts',
      icon: BellRing,
      title: 'Instant Alerts',
      description:
        'Dispatch immediate high-priority emergency notifications across your verified response channels.',
      statusLabel: safetyState.instantAlerts ? 'Armed' : 'Standby',
      active: safetyState.instantAlerts,
    },
    {
      key: 'shareLocation',
      icon: MapPin,
      title: 'Share Location',
      description:
        'Stream encrypted real-time GPS coordinates so responders and loved ones can locate you fast.',
      statusLabel: safetyState.shareLocation ? 'Live' : 'Ready',
      active: safetyState.shareLocation,
    },
    {
      key: 'trustedContacts',
      icon: Users,
      title: 'Trusted Contacts',
      description:
        'Keep your personal safety circle synced and ready to receive instant check-ins and alerts.',
      statusLabel: safetyState.trustedContacts
        ? 'Notified'
        : `${contacts.length} Verified`,
      active: safetyState.trustedContacts,
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-[#070709] text-white">
      <Navbar
        sosActive={safetyState.sosActive}
        userName={user.name}
        onLogout={handleLogout}
      />

      <main className="relative overflow-hidden">
        {/* Subtle top radial charcoal/crimson ambience */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-red-600/[0.05] blur-[120px]"
          aria-hidden="true"
        />

        {syncError && (
          <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-2.5 text-xs text-red-200"
            >
              {syncError}
            </div>
          </div>
        )}

        {/* Hero Section + Guardian Mascot */}
        <section className="relative mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
                <ShieldCheck className="h-3.5 w-3.5 text-red-500" />
                <span>
                  Welcome back, {user.name} · {user.idType} verified
                </span>
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
                Be Safe. <span className="text-red-500">Always.</span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg lg:mx-0">
                HelpHalo pairs immediate emergency response with your quiet
                personal guardian—engineered for clarity, speed, and peace of
                mind when every second counts.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <a
                  href="#sos"
                  className="inline-flex items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(220,38,38,0.28)] transition-colors hover:bg-red-500"
                >
                  Go to Emergency SOS
                </a>
                <a
                  href="#actions"
                  className="inline-flex items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
                >
                  Explore Quick Actions
                </a>
              </div>
            </div>

            {/* Guardian Mascot Illustration */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <GuardianMascot sosActive={safetyState.sosActive} />
            </div>
          </div>
        </section>

        {/* Prominent Emergency SOS Section */}
        <section
          id="sos"
          className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="rounded-3xl border border-zinc-800/90 bg-gradient-to-b from-[#0e0e12] to-[#09090b] px-6 py-12 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)] sm:px-10 sm:py-14">
            <p className="text-xs font-semibold tracking-widest text-red-400 uppercase">
              Emergency Dispatch
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Instant SOS Beacon
            </h2>

            <div className="mt-10">
              <SosButton
                sosActive={safetyState.sosActive}
                loading={sosLoading}
                contactsCount={contacts.length}
                onToggle={handleToggleSos}
              />
            </div>
          </div>
        </section>

        {/* Quick Action Cards */}
        <section
          id="actions"
          className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-widest text-red-400 uppercase">
                Rapid Controls
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                Quick Actions
              </h2>
            </div>
            <p className="text-sm text-zinc-400">
              Tap any module to sync its state with HelpHalo.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {quickActions.map((item) => (
              <QuickActionCard
                key={item.key}
                icon={item.icon}
                title={item.title}
                description={item.description}
                statusLabel={item.statusLabel}
                active={item.active}
                disabled={actionLoading === item.key}
                onToggle={() => toggleAction(item.key)}
              />
            ))}
          </div>
        </section>

        {/* Safety Status Section */}
        <SafetyStatus
          sosActive={safetyState.sosActive}
          instantAlerts={safetyState.instantAlerts}
          shareLocation={safetyState.shareLocation}
          trustedContacts={safetyState.trustedContacts}
          lastLat={safetyState.lastLat}
          lastLng={safetyState.lastLng}
          contacts={contacts}
          recentAlerts={recentAlerts}
          onAddContact={handleAddContact}
          onDeleteContact={handleDeleteContact}
        />
      </main>

      <Footer />
    </div>
  );
}
