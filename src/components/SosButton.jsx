import { Phone, PhoneOff } from 'lucide-react';

/**
 * Prominent Emergency SOS hardware-style trigger button connected to HelpHalo API.
 */
export default function SosButton({
  sosActive,
  loading = false,
  contactsCount = 0,
  onToggle,
}) {
  return (
    <div className="flex flex-col items-center">
      {/* Concentric pulsing rings + prominent circular SOS button */}
      <div className="relative flex items-center justify-center">
        <span
          className={`pointer-events-none absolute h-56 w-56 rounded-full border sm:h-64 sm:w-64 ${
            sosActive
              ? 'animate-sos-ripple border-red-500/60'
              : 'animate-sos-ripple border-red-500/25'
          }`}
          aria-hidden="true"
        />
        <span
          className={`pointer-events-none absolute h-56 w-56 rounded-full border sm:h-64 sm:w-64 ${
            sosActive
              ? 'animate-sos-ripple-delayed border-red-500/45'
              : 'animate-sos-ripple-delayed border-red-500/15'
          }`}
          aria-hidden="true"
        />

        {/* Ambient red glow */}
        <div
          className={`pointer-events-none absolute h-48 w-48 rounded-full blur-2xl transition-all duration-300 sm:h-56 sm:w-56 ${
            sosActive ? 'bg-red-600/40' : 'bg-red-600/20'
          }`}
          aria-hidden="true"
        />

        {/* Thin outer precision halo ring */}
        <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-red-500/35 bg-[#0a0a0c]/80 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)] sm:h-56 sm:w-56">
          <button
            type="button"
            disabled={loading}
            onClick={onToggle}
            aria-pressed={sosActive}
            aria-label={
              sosActive ? 'Cancel Emergency SOS Alert' : 'Trigger Emergency SOS Alert'
            }
            className={`group relative flex h-full w-full cursor-pointer flex-col items-center justify-center rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#070709] active:scale-[0.97] disabled:cursor-wait disabled:opacity-80 ${
              sosActive
                ? 'border-red-400/75 bg-gradient-to-b from-red-500 to-red-700 shadow-[inset_0_2px_14px_rgba(255,255,255,0.28),0_0_45px_rgba(239,68,68,0.6)]'
                : 'border-red-500/50 bg-gradient-to-b from-red-500 to-red-700 shadow-[inset_0_2px_10px_rgba(255,255,255,0.2),0_0_32px_rgba(220,38,38,0.35)] hover:from-red-400 hover:to-red-600 hover:shadow-[inset_0_2px_12px_rgba(255,255,255,0.25),0_0_42px_rgba(239,68,68,0.5)]'
            }`}
          >
            {sosActive ? (
              <>
                <Phone className="mb-1.5 h-8 w-8 animate-pulse text-white sm:h-9 sm:w-9" strokeWidth={2.1} />
                <span className="text-lg font-semibold tracking-wider text-white uppercase sm:text-xl">
                  {loading ? 'Syncing' : 'Active'}
                </span>
              </>
            ) : (
              <>
                <Phone className="mb-1.5 h-7 w-7 text-white transition-transform duration-200 group-hover:scale-105 sm:h-8 sm:w-8" strokeWidth={2.1} />
                <span className="text-3xl font-bold tracking-[0.16em] text-white sm:text-4xl">
                  SOS
                </span>
                <span className="mt-1 text-[10px] font-medium tracking-widest text-red-100/85 uppercase">
                  {loading ? 'Dispatching...' : 'Emergency Call'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Calling state / standby description */}
      <div className="mt-7 flex min-h-[4.5rem] flex-col items-center text-center">
        {sosActive ? (
          <>
            <p className="text-base font-semibold text-white sm:text-lg">
              Calling for help...
            </p>
            <p className="mt-1 max-w-md text-xs text-zinc-400 sm:text-sm">
              Instant Alerts armed, live location sharing active, and{' '}
              {contactsCount} trusted contact{contactsCount === 1 ? '' : 's'}{' '}
              notified.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-red-300">
              <span className="rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5">
                Instant Alerts Armed
              </span>
              <span className="rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5">
                Location Live
              </span>
              <span className="rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5">
                Contacts Notified
              </span>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={onToggle}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/90 px-6 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-60 sm:text-sm"
            >
              <PhoneOff className="h-3.5 w-3.5 text-red-400" />
              {loading ? 'Updating...' : 'Cancel'}
            </button>
          </>
        ) : (
          <p className="max-w-sm text-xs leading-relaxed text-zinc-400 sm:text-sm">
            One tap activates Instant Alerts, live Location Sharing, and notifies{' '}
            {contactsCount} trusted contact{contactsCount === 1 ? '' : 's'}.
          </p>
        )}
      </div>
    </div>
  );
}
