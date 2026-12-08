import { LogOut } from 'lucide-react';

/**
 * Shared HelpHalo shield and red cross geometric emblem.
 */
export function HelpHaloMark({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 2.5L4.5 5.6V11.3C4.5 16.1 7.7 20.4 12 21.8C16.3 20.4 19.5 16.1 19.5 11.3V5.6L12 2.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.2V15.2M8.5 11.7H15.5"
        stroke="#EF4444"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Top navigation bar with HelpHalo shield emblem, single-page section links,
 * live guardian protection state indicator, and sign-out control.
 */
export default function Navbar({ sosActive, userName, onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-900/90 bg-[#050506]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* HelpHalo Brand Logo (Shield + Red Cross Mark) */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label="HelpHalo Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800/90 bg-[#101013] transition-colors group-hover:border-zinc-700">
            <HelpHaloMark className="h-5 w-5" />
          </span>

          <div className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight text-white">
              Help<span className="text-red-500">Halo</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-widest text-zinc-500 uppercase">
              Personal Safety
            </span>
          </div>
        </a>

        {/* Single-page section anchors */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-sm font-medium text-zinc-400 md:flex"
        >
          <a href="#sos" className="transition-colors hover:text-white">
            Emergency SOS
          </a>
          <a href="#actions" className="transition-colors hover:text-white">
            Quick Actions
          </a>
          <a href="#status" className="transition-colors hover:text-white">
            Safety Status
          </a>
        </nav>

        {/* System Status Pill & Optional Sign Out */}
        <div className="flex items-center gap-2.5">
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              sosActive
                ? 'border-red-500/40 bg-red-500/10 text-red-300'
                : 'border-zinc-800 bg-[#101013] text-zinc-300'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  sosActive ? 'animate-ping bg-red-500' : 'bg-emerald-500/70'
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  sosActive ? 'bg-red-500' : 'bg-emerald-400'
                }`}
              />
            </span>
            <span>{sosActive ? 'Calling for Help' : 'Guardian Ready'}</span>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={userName ? `Sign out (${userName})` : 'Sign out'}
              aria-label="Sign out"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-800 bg-[#101013] px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
