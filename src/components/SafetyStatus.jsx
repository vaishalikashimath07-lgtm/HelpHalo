import { Activity, MapPin, Radio, ShieldCheck, Users } from 'lucide-react';

/**
 * Displays the live readiness and telemetry overview for HelpHalo.
 */
export default function SafetyStatus({
  sosActive,
  instantAlerts,
  shareLocation,
  trustedContacts,
}) {
  const statusItems = [
    {
      label: 'Guardian Shield',
      value: sosActive ? 'Emergency Protocol Armed' : 'Active & Monitoring',
      icon: ShieldCheck,
      highlight: sosActive ? 'alert' : 'ok',
    },
    {
      label: 'Alert Channel',
      value:
        sosActive || instantAlerts
          ? 'Priority Dispatch Ready'
          : 'Standby · Encrypted',
      icon: Radio,
      highlight: sosActive || instantAlerts ? 'alert' : 'ok',
    },
    {
      label: 'Location Telemetry',
      value:
        sosActive || shareLocation
          ? 'Live Coordinates Armed'
          : 'On-Demand Precision',
      icon: MapPin,
      highlight: sosActive || shareLocation ? 'alert' : 'ok',
    },
    {
      label: 'Trusted Circle',
      value: trustedContacts
        ? '3 Contacts Notified (Preview)'
        : '3 Verified Contacts Ready',
      icon: Users,
      highlight: trustedContacts ? 'alert' : 'ok',
    },
  ];

  return (
    <section id="status" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-zinc-800/90 bg-[#0b0b0e] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800/80 pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-red-400 uppercase">
              <Activity className="h-3.5 w-3.5" />
              Safety Status
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              System Readiness &amp; Telemetry
            </h2>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2.5 rounded-xl border px-4 py-2 text-xs font-medium ${
              sosActive
                ? 'border-red-500/40 bg-red-500/10 text-red-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                sosActive ? 'bg-red-500 animate-pulse' : 'bg-emerald-400'
              }`}
            />
            <span>
              {sosActive
                ? 'Alert State: Broadcast Active'
                : 'All Protection Subsystems Nominal'}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statusItems.map((item) => {
            const ItemIcon = item.icon;
            const isAlert = item.highlight === 'alert';

            return (
              <div
                key={item.label}
                className={`rounded-2xl border p-4 transition-colors ${
                  isAlert
                    ? 'border-red-500/35 bg-red-950/15'
                    : 'border-zinc-800/80 bg-zinc-950/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">
                    {item.label}
                  </span>
                  <ItemIcon
                    className={`h-4 w-4 ${
                      isAlert ? 'text-red-400' : 'text-zinc-400'
                    }`}
                    strokeWidth={1.8}
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-white">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
