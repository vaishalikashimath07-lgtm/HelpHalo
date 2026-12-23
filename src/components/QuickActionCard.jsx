import { ChevronRight } from 'lucide-react';

/**
 * Reusable quick-action card for primary HelpHalo safety controls.
 */
export default function QuickActionCard({
  icon: Icon,
  title,
  description,
  statusLabel,
  active,
  disabled = false,
  onToggle,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      aria-pressed={active}
      className={`group flex w-full cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/70 disabled:cursor-wait disabled:opacity-75 ${
        active
          ? 'border-red-500/45 bg-zinc-900/90 shadow-[0_0_30px_rgba(239,68,68,0.08)]'
          : 'border-zinc-800/90 bg-[#0d0d10] hover:border-zinc-700 hover:bg-zinc-900/65'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
              active
                ? 'border-red-500/40 bg-red-500/15 text-red-400'
                : 'border-zinc-800 bg-zinc-950 text-zinc-200 group-hover:border-zinc-700'
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              active
                ? 'border-red-500/35 bg-red-500/10 text-red-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active ? 'bg-red-500 animate-pulse' : 'bg-zinc-500'
              }`}
            />
            {statusLabel}
          </span>
        </div>

        <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4 text-xs font-medium">
        <span className={active ? 'text-red-400' : 'text-zinc-400 group-hover:text-zinc-200'}>
          {active ? 'Active · Synced' : 'Tap to activate'}
        </span>
        <ChevronRight
          className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 ${
            active ? 'text-red-400' : 'text-zinc-500 group-hover:text-zinc-300'
          }`}
        />
      </div>
    </button>
  );
}
