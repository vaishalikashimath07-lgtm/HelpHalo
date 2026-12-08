import { HelpHaloMark } from './Navbar';

/**
 * Minimal single-page footer for HelpHalo.
 */
export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-[#050506]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-zinc-300">
          <HelpHaloMark className="h-4 w-4" />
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
