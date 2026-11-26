import React, { useState } from 'react';

interface AttendancePoint {
  label: string;
  members: number;
  visitors: number;
}

export const AttendanceBarChart: React.FC<{ data: AttendancePoint[] }> = ({
  data,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxTotal = Math.max(...data.map((d) => d.members + d.visitors), 900);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs text-[#77827D] mb-4">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#087A50] inline-block" />
            Members
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#A7DFC1] inline-block" />
            Visitors
          </span>
        </div>
        <span className="tabular-nums font-mono text-[11px]">Peak: 872</span>
      </div>

      <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 border-b border-[#E8EEE9]">
        {data.map((point, idx) => {
          const total = point.members + point.visitors;
          const totalPct = Math.round((total / maxTotal) * 100);
          const visitorPct = Math.round((point.visitors / total) * 100);
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={point.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex flex-col items-center h-full justify-end group cursor-pointer"
            >
              {isHovered && (
                <div className="absolute -top-2 z-10 bg-[#17251F] text-white text-[11px] rounded-md px-2 py-1 whitespace-nowrap shadow-md pointer-events-none tabular-nums">
                  {point.label}: {total} ({point.visitors} guests)
                </div>
              )}
              <div
                style={{ height: `${Math.max(totalPct, 12)}%` }}
                className={`w-full max-w-[38px] rounded-t-md overflow-hidden flex flex-col transition-opacity duration-150 ${
                  hoveredIdx !== null && !isHovered ? 'opacity-65' : 'opacity-100'
                }`}
              >
                <div
                  style={{ height: `${Math.max(visitorPct, 6)}%` }}
                  className="w-full bg-[#A7DFC1]"
                />
                <div className="flex-1 w-full bg-[#087A50]" />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-6 gap-3 mt-2">
        {data.map((point) => (
          <div
            key={point.label}
            className="text-center text-[11px] text-[#77827D] tabular-nums"
          >
            {point.label}
          </div>
        ))}
      </div>
    </div>
  );
};

interface GrowthPoint {
  label: string;
  total: number;
}

export const MembershipLineChart: React.FC<{ data: GrowthPoint[] }> = ({
  data,
}) => {
  const width = 460;
  const height = 160;
  const padX = 28;
  const padY = 18;
  const min = Math.min(...data.map((d) => d.total)) - 25;
  const max = Math.max(...data.map((d) => d.total)) + 25;

  const coords = data.map((d, i) => {
    const x =
      padX + (i / Math.max(data.length - 1, 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((d.total - min) / Math.max(max - min, 1)) * (height - padY * 2);
    return { x, y, ...d };
  });

  const pathD = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${
    height - padY
  } L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 overflow-visible"
        role="img"
        aria-label="Membership growth trend chart"
      >
        <defs>
          <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16A36A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#16A36A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E8EEE9"
              strokeDasharray="3 3"
            />
          );
        })}
        <path d={areaD} fill="url(#emeraldArea)" />
        <path
          d={pathD}
          fill="none"
          stroke="#087A50"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((pt) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4"
              fill="#FFFFFF"
              stroke="#087A50"
              strokeWidth="2"
            />
            <text
              x={pt.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-[#77827D] text-[10px]"
            >
              {pt.label}
            </text>
            <text
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              className="fill-[#17251F] text-[10px] font-medium tabular-nums"
            >
              {pt.total}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
