import { useState } from 'react';
import { BellRing, MapPin, ShieldCheck, Users } from 'lucide-react';
import Navbar from './components/Navbar';
import GuardianMascot from './components/GuardianMascot';
import SosButton from './components/SosButton';
import QuickActionCard from './components/QuickActionCard';
import SafetyStatus from './components/SafetyStatus';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [sosActive, setSosActive] = useState(false);
  const [actions, setActions] = useState({
    instantAlerts: false,
    shareLocation: false,
    trustedContacts: false,
  });

  const toggleAction = (key) => {
    setActions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const quickActions = [
    {
      key: 'instantAlerts',
      icon: BellRing,
      title: 'Instant Alerts',
      description:
        'Dispatch immediate high-priority emergency notifications across your verified response channels.',
      statusLabel: actions.instantAlerts ? 'Armed' : 'Standby',
      active: actions.instantAlerts,
    },
    {
      key: 'shareLocation',
      icon: MapPin,
      title: 'Share Location',
      description:
        'Stream encrypted real-time GPS coordinates so responders and loved ones can locate you fast.',
      statusLabel: actions.shareLocation ? 'Live' : 'Ready',
      active: actions.shareLocation,
    },
    {
      key: 'trustedContacts',
      icon: Users,
      title: 'Trusted Contacts',
      description:
        'Keep your personal safety circle synced and ready to receive instant check-ins and alerts.',
      statusLabel: actions.trustedContacts ? 'Notified' : '3 Verified',
      active: actions.trustedContacts,
    },
  ];

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <div id="top" className="min-h-screen bg-[#070709] text-white">
      <Navbar
        sosActive={sosActive}
        userName={user.name}
        onLogout={() => {
          setSosActive(false);
          setUser(null);
        }}
      />

      <main className="relative overflow-hidden">
        {/* Subtle top radial charcoal/crimson ambience */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-red-600/[0.05] blur-[120px]"
          aria-hidden="true"
        />

        {/* Hero Section + Guardian Mascot */}
        <section className="relative mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300">
                <ShieldCheck className="h-3.5 w-3.5 text-red-500" />
                <span>Welcome back, {user.name}</span>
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
              <GuardianMascot sosActive={sosActive} />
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
                sosActive={sosActive}
                onToggle={() => setSosActive((prev) => !prev)}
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
              Tap any module to preview its armed state.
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
                onToggle={() => toggleAction(item.key)}
              />
            ))}
          </div>
        </section>

        {/* Safety Status Section */}
        <SafetyStatus
          sosActive={sosActive}
          instantAlerts={actions.instantAlerts}
          shareLocation={actions.shareLocation}
          trustedContacts={actions.trustedContacts}
        />
      </main>

      <Footer />
    </div>
  );
}
