export const SidebarRocket = () => (
  <svg viewBox="0 0 80 80" className="w-16 h-16 drop-shadow-[0_6px_16px_rgba(99,102,241,0.45)]" fill="none">
    <defs>
      <linearGradient id="rkBody" x1="25" y1="55" x2="58" y2="14" gradientUnits="userSpaceOnUse">
        <stop stopColor="#818cf8" />
        <stop offset="1" stopColor="#22d3ee" />
      </linearGradient>
      <linearGradient id="rkFlame" x1="22" y1="56" x2="10" y2="70" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fde047" />
        <stop offset="1" stopColor="#f97316" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="20" r="2" fill="#67e8f9" opacity="0.85" />
    <circle cx="64" cy="48" r="1.8" fill="#a5b4fc" opacity="0.8" />
    <circle cx="28" cy="12" r="1.5" fill="#e0e7ff" opacity="0.7" />
    <path d="M26 52C20 55 15 62 12 68C18 65 25 60 28 54Z" fill="url(#rkFlame)" />
    <path d="M27 36L19 42L28 48Z" fill="#6366f1" />
    <path d="M44 53L38 61L32 52Z" fill="#4f46e5" />
    <path
      d="M58 14C44 16 32 28 24 44L36 56C52 48 64 36 66 22C66.3 18.5 61.5 13.7 58 14Z"
      fill="url(#rkBody)"
    />
    <circle cx="46" cy="34" r="6.5" fill="#0f172a" stroke="#e0f2fe" strokeWidth="2.2" />
    <circle cx="47.5" cy="32.5" r="2" fill="#67e8f9" />
  </svg>
);

export const GoalHouse = () => (
  <svg viewBox="0 0 110 82" className="w-24 h-18 shrink-0" fill="none">
    <defs>
      <linearGradient id="roofG" x1="15" y1="35" x2="90" y2="10" gradientUnits="userSpaceOnUse">
        <stop stopColor="#64748b" />
        <stop offset="1" stopColor="#334155" />
      </linearGradient>
    </defs>
    <ellipse cx="55" cy="72" rx="46" ry="6" fill="#e2e8f0" opacity="0.7" />
    <rect x="24" y="34" width="60" height="36" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <path d="M14 38L54 10L94 38H85L54 16.5L23 38H14Z" fill="url(#roofG)" />
    <rect x="64" y="14" width="9" height="14" rx="1.5" fill="#475569" />
    <rect x="34" y="42" width="13" height="11" rx="1.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />
    <rect x="62" y="42" width="13" height="11" rx="1.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />
    <rect x="49" y="50" width="10" height="20" rx="1.5" fill="#a78bfa" />
    <circle cx="19" cy="65" r="8" fill="#86efac" />
    <circle cx="26" cy="67" r="6" fill="#4ade80" />
    <circle cx="88" cy="65" r="8" fill="#86efac" />
    <circle cx="82" cy="67" r="5.5" fill="#4ade80" />
  </svg>
);

export const RobotAvatar = ({ className = 'w-20 h-20' }) => (
  <img
    src="/ai-robot.jpg"
    alt="CreditWise AI Assistant"
    className={`${className} rounded-2xl object-cover mix-blend-multiply select-none`}
  />
);

export const ExistingHistoryArt = () => (
  <svg viewBox="0 0 185 165" className="w-[155px] sm:w-[175px] h-auto shrink-0 select-none" fill="none">
    <defs>
      <linearGradient id="ehCardGrad" x1="18" y1="88" x2="122" y2="148" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8163ff" />
        <stop offset="55%" stopColor="#6242f5" />
        <stop offset="100%" stopColor="#462bc8" />
      </linearGradient>
      <linearGradient id="ehArcGrad" x1="65" y1="54" x2="152" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22c55e" />
        <stop offset="100%" stopColor="#16a34a" />
      </linearGradient>
      <linearGradient id="ehChip" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <filter id="ehShadow" x="-15%" y="-15%" width="135%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#312e81" floodOpacity="0.16" />
      </filter>
    </defs>

    {/* Tilted White Report Sheet */}
    <g transform="rotate(6 112 72)" filter="url(#ehShadow)">
      <rect x="64" y="10" width="96" height="118" rx="16" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
      {/* Mini Gauge Track */}
      <path d="M84 62 A 28 28 0 0 1 140 62" stroke="#e5e7eb" strokeWidth="9" strokeLinecap="round" />
      {/* Mini Gauge Active Arc */}
      <path d="M84 62 A 28 28 0 0 1 134 45" stroke="url(#ehArcGrad)" strokeWidth="9" strokeLinecap="round" />
      {/* 720 Label */}
      <text x="112" y="61" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">
        720
      </text>
      {/* Placeholder report lines */}
      <rect x="82" y="79" width="60" height="5" rx="2.5" fill="#e2e8f0" />
      <rect x="82" y="90" width="46" height="5" rx="2.5" fill="#e2e8f0" />
      <rect x="82" y="101" width="52" height="5" rx="2.5" fill="#e2e8f0" />
    </g>

    {/* Floating 3D Purple Credit Card */}
    <g transform="rotate(-7 70 116)" filter="url(#ehShadow)">
      <rect x="14" y="82" width="112" height="70" rx="13" fill="url(#ehCardGrad)" />
      {/* Subtle diagonal sheen */}
      <path d="M26 82H62L36 152H14C14 152 14 114 14 95C14 88 20 82 26 82Z" fill="#ffffff" opacity="0.09" />
      {/* EMV Gold Chip */}
      <rect x="28" y="104" width="18" height="14" rx="3" fill="url(#ehChip)" />
      <path d="M37 104V118M28 111H46" stroke="#b45309" strokeWidth="0.9" opacity="0.7" />
      {/* Contactless Waves */}
      <path d="M98 107C100.5 109.5 100.5 113.5 98 116" stroke="#e0e7ff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <path d="M103 103.5C107 108 107 115 103 119.5" stroke="#e0e7ff" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
      {/* Card Dots */}
      <rect x="28" y="132" width="38" height="4" rx="2" fill="#e0e7ff" opacity="0.5" />
      <rect x="72" y="132" width="34" height="4" rx="2" fill="#e0e7ff" opacity="0.35" />
    </g>

    {/* Tiny decorative star/dot */}
    <circle cx="152" cy="142" r="4" fill="#c7d2fe" opacity="0.8" />
    <circle cx="24" cy="60" r="3" fill="#ddd6fe" />
  </svg>
);

export const NewUserStepsArt = () => (
  <svg viewBox="0 0 185 165" className="w-[155px] sm:w-[175px] h-auto shrink-0 select-none" fill="none">
    <defs>
      <linearGradient id="stepTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ede9fe" />
        <stop offset="100%" stopColor="#ddd6fe" />
      </linearGradient>
      <linearGradient id="stepFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c4b5fd" />
        <stop offset="100%" stopColor="#a78bfa" />
      </linearGradient>
      <linearGradient id="stepSide" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#b4a3fc" />
        <stop offset="100%" stopColor="#8b5cf6" />
      </linearGradient>
      <linearGradient id="flagGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6343f5" />
        <stop offset="100%" stopColor="#4328c9" />
      </linearGradient>
      <filter id="nsShadow" x="-15%" y="-15%" width="135%" height="140%">
        <feDropShadow dx="0" dy="9" stdDeviation="7" floodColor="#4c1d95" floodOpacity="0.14" />
      </filter>
    </defs>

    {/* Ground soft ellipse */}
    <ellipse cx="96" cy="148" rx="68" ry="8" fill="#e0e7ff" opacity="0.6" />

    {/* Curved Growth Arrow */}
    <path
      d="M46 86 C 60 58, 78 44, 102 36"
      stroke="#818cf8"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path d="M94 33 L103 35.5 L98 43" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />

    <g filter="url(#nsShadow)">
      {/* Step 1 (Short Left) */}
      <polygon points="18,118 46,108 66,118 38,128" fill="url(#stepTop)" />
      <polygon points="18,118 38,128 38,146 18,136" fill="url(#stepFront)" />
      <polygon points="38,128 66,118 66,136 38,146" fill="url(#stepSide)" />

      {/* Step 2 (Middle) */}
      <polygon points="56,96 86,86 108,96 78,106" fill="url(#stepTop)" />
      <polygon points="56,96 78,106 78,146 56,136" fill="url(#stepFront)" />
      <polygon points="78,106 108,96 108,136 78,146" fill="url(#stepSide)" />

      {/* Step 3 (Tall Right) */}
      <polygon points="98,70 132,58 158,70 124,82" fill="url(#stepTop)" />
      <polygon points="98,70 124,82 124,146 98,134" fill="url(#stepFront)" />
      <polygon points="124,82 158,70 158,134 124,146" fill="url(#stepSide)" />
    </g>

    {/* Green Sprout on Step 1 */}
    <path d="M40 119 C40 109, 39 104, 39 101" stroke="#16a34a" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M39 106 C30 105, 27 98, 28 94 C34 95, 39 99, 39 106Z" fill="#22c55e" />
    <path d="M40 104 C48 103, 52 96, 51 92 C45 93, 40 97, 40 104Z" fill="#16a34a" />

    {/* Purple Milestone Flag on Step 3 */}
    <path d="M128 69 V22" stroke="#4c1d95" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M129 22 L166 36 L129 48 Z" fill="url(#flagGrad)" />
    <circle cx="128" cy="21" r="2.8" fill="#4c1d95" />
  </svg>
);
