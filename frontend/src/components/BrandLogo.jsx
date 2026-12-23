export const BrandLogo = ({ subtitle = 'Your Credit Health Partner', showDivider = false, compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg
      width={compact ? 28 : 34}
      height={compact ? 28 : 34}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="cwBarGrad" x1="0" y1="36" x2="36" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1b6dff" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#1ef2e7" />
        </linearGradient>
      </defs>
      <rect x="4" y="20" width="7" height="12" rx="3.5" fill="url(#cwBarGrad)" opacity="0.88" />
      <rect x="14.5" y="13" width="7" height="19" rx="3.5" fill="url(#cwBarGrad)" />
      <rect x="25" y="5" width="7" height="27" rx="3.5" fill="url(#cwBarGrad)" />
    </svg>
    <div className="flex items-center gap-3 min-w-0">
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight text-white ${compact ? 'text-[17px]' : 'text-[20px]'}`}>
          CreditWise <span className="text-[#19e8e8]">AI</span>
        </div>
        {!showDivider && subtitle && (
          <div className="text-[10.5px] font-medium text-slate-300/80 tracking-wide truncate">{subtitle}</div>
        )}
      </div>
      {showDivider && subtitle && (
        <>
          <span className="hidden md:block h-5 w-px bg-white/20" />
          <span className="hidden md:block text-xs font-medium text-slate-300/85 tracking-wide">{subtitle}</span>
        </>
      )}
    </div>
  </div>
);

export default BrandLogo;
