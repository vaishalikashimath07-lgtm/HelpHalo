/**
 * Minimal single-page footer for HelpHalo.
 */
export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-[#050506]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-zinc-300">
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            aria-hidden="true"
          >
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
          <span className="font-semibold text-white">
            Help<span className="text-red-500">Halo</span>
          </span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-400">Be Safe. Always.</span>
        </div>

        <p className="text-center text-zinc-500 sm:text-right">
          Personal Safety Technology Interface · Frontend Preview
        </p>
      </div>
    </footer>
  );
}
