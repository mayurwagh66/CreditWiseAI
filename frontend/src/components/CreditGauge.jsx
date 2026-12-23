export const CreditScoreGauge = ({ score = null, label = 'Good', size = 180 }) => {
  const hasScore = score !== null && score !== undefined && Number.isFinite(Number(score));
  const clamped = hasScore ? Math.min(900, Math.max(300, Number(score))) : 300;
  const pct = (clamped - 300) / 600; // 0 to 1
  const radius = 72;
  const cx = 96;
  const cy = 92;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const badgeClass = !hasScore
    ? 'bg-slate-100 text-slate-600'
    : clamped >= 700
      ? 'bg-emerald-100 text-emerald-700'
      : clamped >= 650
        ? 'bg-amber-100 text-amber-700'
        : 'bg-rose-100 text-rose-700';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: Math.round(size * 0.62) }}>
        <svg viewBox="0 0 192 114" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="scoreArcGrad" x1="16" y1="92" x2="176" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="35%" stopColor="#facc15" />
              <stop offset="70%" stopColor="#84cc16" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          {/* Track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#e8ecf5"
            strokeWidth="15"
            strokeLinecap="round"
          />
          {/* Value arc */}
          {hasScore && (
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
              fill="none"
              stroke="url(#scoreArcGrad)"
              strokeWidth="15"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          )}
          <text x="20" y="112" fontSize="11" fill="#64748b" fontWeight="600">
            300
          </text>
          <text x="150" y="112" fontSize="11" fill="#64748b" fontWeight="600">
            900
          </text>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          {hasScore ? (
            <>
              <span
                className={`leading-none font-extrabold text-slate-900 tracking-tight ${
                  size >= 240 ? 'text-[46px]' : 'text-[36px]'
                }`}
              >
                {Math.round(clamped)}
              </span>
              <span
                className={`mt-1.5 rounded-full font-bold ${badgeClass} ${
                  size >= 240 ? 'px-4 py-0.5 text-xs' : 'px-3 py-0.5 text-xs'
                }`}
              >
                {label}
              </span>
            </>
          ) : (
            <>
              <span className="text-sm font-bold text-slate-700 text-center leading-tight px-4">
                No History
              </span>
              <span className="mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                First Credit Path
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const HealthRing = ({ value = 82, size = 104 }) => {
  const pct = Math.min(100, Math.max(0, Number(value) || 0));
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  const strokeColor = pct >= 75 ? '#16a34a' : pct >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e6eef0" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <span className="absolute text-2xl font-extrabold text-slate-900">{Math.round(pct)}%</span>
    </div>
  );
};
