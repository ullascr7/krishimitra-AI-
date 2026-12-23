interface YieldGaugeProps {
  value: number;
  maxValue: number;
  regionalAvg: number;
  unit?: string;
  deltaPercent: number;
  label: string;
  avgLabel: string;
}

export function YieldGauge({
  value,
  maxValue,
  regionalAvg,
  unit = 't/ha',
  deltaPercent,
  label,
  avgLabel,
}: YieldGaugeProps) {
  const safeMax = Math.max(maxValue, 0.1);
  const ratio = Math.max(0, Math.min(1, value / safeMax));
  const avgRatio = Math.max(0, Math.min(1, regionalAvg / safeMax));

  const radius = 84;
  const cx = 110;
  const cy = 104;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const avgAngle = Math.PI * (1 - avgRatio);
  const markerX = cx + radius * Math.cos(avgAngle);
  const markerY = cy - radius * Math.sin(avgAngle);

  const strokeColor =
    deltaPercent >= 0 ? '#22C55E' : deltaPercent >= -12 ? '#F59E0B' : '#DC2626';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[220px] h-[126px]">
        <svg viewBox="0 0 220 124" className="w-full h-full overflow-visible" role="img" aria-label={`${label}: ${value} ${unit}`}>
          <defs>
            <linearGradient id="yieldArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={deltaPercent >= 0 ? '#16A34A' : strokeColor} />
              <stop offset="100%" stopColor={strokeColor} />
            </linearGradient>
          </defs>

          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#E2EAE3"
            strokeWidth="14"
            strokeLinecap="round"
          />

          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="url(#yieldArcGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.3s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.25s ease' }}
          />

          <circle
            cx={markerX}
            cy={markerY}
            r="5"
            fill="#0F2A1D"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          <text
            x={cx}
            y={cy - 18}
            textAnchor="middle"
            className="font-display font-bold tabular-nums fill-[#0F172A]"
            style={{ fontSize: '30px' }}
          >
            {value.toFixed(2)}
          </text>
          <text
            x={cx}
            y={cy + 2}
            textAnchor="middle"
            className="font-mono fill-[#475569]"
            style={{ fontSize: '11px' }}
          >
            {unit}
          </text>
        </svg>
      </div>

      <div className="mt-1 flex items-center gap-3 text-xs text-slate-600 tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#0F2A1D]" />
          {avgLabel}: {regionalAvg.toFixed(2)}
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span
          className={`font-semibold ${
            deltaPercent >= 0
              ? 'text-emerald-700'
              : deltaPercent >= -12
              ? 'text-amber-700'
              : 'text-red-700'
          }`}
        >
          {deltaPercent >= 0 ? '+' : ''}
          {deltaPercent.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}
