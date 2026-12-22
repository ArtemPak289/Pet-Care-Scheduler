import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import type { SpeciesCountItem } from '../types';
import { getSpeciesStyle } from '../utils/format';

export function AnimatedNumber({ value, className = '' }: { value: number; className?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(mv, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [mv, value]);

  return <motion.span className={`tabular-nums ${className}`}>{rounded}</motion.span>;
}

export function SpeciesDonutChart({ data }: { data: SpeciesCountItem[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="flex h-36 items-center justify-center text-sm text-[#767067]">
        Add pets to visualize species mix.
      </div>
    );
  }

  let runningOffset = 0;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#ece4d6"
            strokeWidth="16"
          />
          {data.map((item, idx) => {
            const fraction = item.count / total;
            const segmentLen = Math.max(0, fraction * circumference - 3);
            const dashOffset = -runningOffset;
            runningOffset += fraction * circumference;
            const color = getSpeciesStyle(item.species).hex;

            return (
              <motion.circle
                key={item.species}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth="16"
                strokeLinecap="round"
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray: `${segmentLen} ${circumference}` }}
                transition={{
                  duration: 0.85,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-serif-editorial text-2xl font-semibold text-[#1c1917] tabular-nums">
            {total}
          </span>
          <span className="text-[11px] font-medium text-[#767067]">
            {total === 1 ? 'pet' : 'pets'}
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-2.5">
        {data.map((item) => {
          const style = getSpeciesStyle(item.species);
          const pct = Math.round((item.count / total) * 100);
          return (
            <div key={item.species} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: style.hex }}
                />
                <span className="truncate font-medium text-[#1c1917]">{item.species}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-[#767067] tabular-nums">
                {item.count} · {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ComplianceRing({
  upToDate,
  total,
}: {
  upToDate: number;
  total: number;
}) {
  const pct = total === 0 ? 100 : Math.round((upToDate / total) * 100);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dash = (pct / 100) * circumference;

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={radius} fill="none" stroke="#f0e7db" strokeWidth="10" />
        <motion.circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke={pct >= 70 ? '#2f6f56' : '#c85a32'}
          strokeWidth="10"
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif-editorial text-xl font-semibold text-[#1c1917] tabular-nums">
          {pct}%
        </span>
        <span className="text-[10px] font-medium text-[#767067]">current</span>
      </div>
    </div>
  );
}
