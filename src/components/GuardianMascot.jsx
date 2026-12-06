/**
 * Soft studio-lit white guardian companion mascot inspired by the HelpHalo UI aesthetic.
 * Emerges softly from the dark charcoal canvas framed by a subtle red protective shield aura.
 */
export default function GuardianMascot({ sosActive = false }) {
  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Soft ambient radial glow behind the guardian */}
      <div
        className={`pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500 ${
          sosActive ? 'bg-red-700/22' : 'bg-red-900/12'
        }`}
        aria-hidden="true"
      />

      <div className="animate-halo-float relative">
        <svg
          viewBox="0 0 280 270"
          className="h-64 w-64 sm:h-72 sm:w-72"
          role="img"
          aria-label="HelpHalo dim-lit guardian companion"
        >
          <defs>
            {/* Balanced low-key pearl studio shading for head */}
            <radialGradient id="guardianHeadGrad" cx="46%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#D4D4D8" />
              <stop offset="36%" stopColor="#94949E" />
              <stop offset="72%" stopColor="#3F3F46" />
              <stop offset="100%" stopColor="#141418" />
            </radialGradient>

            {/* Balanced dark charcoal-pearl shading for broad rounded torso */}
            <radialGradient id="guardianBodyGrad" cx="48%" cy="18%" r="74%">
              <stop offset="0%" stopColor="#9F9FA9" />
              <stop offset="34%" stopColor="#52525B" />
              <stop offset="70%" stopColor="#202026" />
              <stop offset="100%" stopColor="#070709" />
            </radialGradient>

            {/* Smooth bottom fade mask into dark canvas */}
            <linearGradient id="bottomFade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#070709" stopOpacity="0" />
              <stop offset="55%" stopColor="#070709" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#070709" stopOpacity="1" />
            </linearGradient>

            {/* Muted crimson shield aura stroke */}
            <linearGradient id="shieldAuraStroke" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={sosActive ? '0.78' : '0.48'} />
              <stop offset="68%" stopColor="#B91C1C" stopOpacity={sosActive ? '0.42' : '0.22'} />
              <stop offset="100%" stopColor="#450A0A" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="topRimGlow" cx="50%" cy="18%" r="55%">
              <stop offset="0%" stopColor="#F4F4F5" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#F4F4F5" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Protective Shield Outline Framing the Guardian */}
          <path
            d="M140 52 L54 88 V152 C54 205 92 240 140 256 C188 240 226 205 226 152 V88 Z"
            fill="none"
            stroke="url(#shieldAuraStroke)"
            strokeWidth={sosActive ? '1.9' : '1.35'}
            className="animate-halo-ring"
            style={{ transformOrigin: '140px 154px' }}
          />
          <path
            d="M140 62 L63 94 V152 C63 198 97 230 140 244 C183 230 217 198 217 152 V94 Z"
            fill="none"
            stroke="#B91C1C"
            strokeWidth="0.7"
            opacity={sosActive ? '0.3' : '0.16'}
          />

          {/* Broad Rounded Shoulders & Torso */}
          <path
            d="M42 252 C42 178, 76 138, 140 138 C204 138, 238 178, 238 252 Z"
            fill="url(#guardianBodyGrad)"
          />

          {/* Subtle arm seam contours */}
          <path
            d="M78 178 C71 200, 68 225, 68 250"
            fill="none"
            stroke="#09090B"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M202 178 C209 200, 212 225, 212 250"
            fill="none"
            stroke="#09090B"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Recessed Circular Chest Port Emblem */}
          <g opacity="0.65">
            <circle
              cx="176"
              cy="192"
              r="14"
              fill="none"
              stroke={sosActive ? '#EF4444' : '#3F3F46'}
              strokeWidth="1.4"
            />
            <circle
              cx="176"
              cy="192"
              r="8.5"
              fill="none"
              stroke={sosActive ? '#FCA5A5' : '#52525B'}
              strokeWidth="0.9"
              opacity="0.65"
            />
            {sosActive && (
              <circle cx="176" cy="192" r="3" fill="#EF4444" />
            )}
          </g>

          {/* Soft Neck Shadow */}
          <ellipse cx="140" cy="144" rx="45" ry="11.5" fill="#070709" opacity="0.58" />

          {/* Smooth Pill-Oval Dim-Lit Head */}
          <rect
            x="92"
            y="72"
            width="96"
            height="72"
            rx="36"
            fill="url(#guardianHeadGrad)"
          />

          {/* Subtle dim studio top rim light */}
          <ellipse cx="136" cy="84" rx="26" ry="8.5" fill="url(#topRimGlow)" />

          {/* Signature Gentle Eyes Connected by Clean Horizontal Line */}
          <g>
            <line
              x1="115"
              y1="109"
              x2="165"
              y2="109"
              stroke="#09090B"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <circle cx="115" cy="109" r="6.1" fill="#070709" />
            <circle cx="165" cy="109" r="6.1" fill="#070709" />

            {/* Soft eye catchlights */}
            <circle cx="113" cy="107" r="1.25" fill="#E4E4E7" opacity="0.28" />
            <circle cx="163" cy="107" r="1.25" fill="#E4E4E7" opacity="0.28" />
          </g>

          {/* Smooth fade into background at base */}
          <rect x="25" y="182" width="230" height="84" fill="url(#bottomFade)" />
        </svg>
      </div>

      {/* Guardian Companion Label */}
      <div className="-mt-2 inline-flex items-center gap-2 rounded-full border border-zinc-800/85 bg-[#0e0e12]/95 px-3.5 py-1 text-xs text-zinc-400">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            sosActive ? 'bg-red-500/95 animate-pulse' : 'bg-zinc-300'
          }`}
        />
        <span>
          {sosActive
            ? 'Halo Companion · Active Protection'
            : 'Halo Companion · Always Ready'}
        </span>
      </div>
    </div>
  );
}
