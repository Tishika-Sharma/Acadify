"use client";

import { useId } from "react";

interface RingSegment {
  label: string;
  value: number; // completed count
  total: number; // total count
  color: string; // active glowing color
}

interface ProgressRingProps {
  segments: RingSegment[];
  centerValue: number;
  centerTotal: number;
}

export default function ProgressRing({ segments, centerValue, centerTotal }: ProgressRingProps) {
  const glowFilterId = useId();
  const radius = 38;
  const stroke = 6;
  const circumference = 2 * Math.PI * radius;

  // If there are no questions at all, fallback to an empty default state
  const grandTotal = segments.reduce((sum, s) => sum + s.total, 0) || 1;

  // Filter out segments with 0 total questions to prevent dividing by zero
  const activeSegments = segments.filter((s) => s.total > 0);

  // We want a small gap between each segment (in pixels of circumference)
  const gapSize = activeSegments.length > 1 ? 5 : 0;
  const totalGaps = gapSize * activeSegments.length;
  const availCircumference = circumference - totalGaps;

  let offsetSoFar = 0;

  return (
    <div className="flex items-center gap-6">
      {/* SVG Circular Ring */}
      <div className="relative w-28 h-28 shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <defs>
            {/* Glow Filter */}
            <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {activeSegments.map((seg) => {
            // Calculate size of this segment track
            const segLength = (seg.total / grandTotal) * availCircumference;
            // Calculate completed progress within this segment
            const completedRatio = seg.total > 0 ? seg.value / seg.total : 0;
            const completedLength = completedRatio * segLength;

            // Offset shifts the segment clockwise (negative strokeDashoffset)
            const currentOffset = offsetSoFar;
            offsetSoFar += segLength + gapSize;

            return (
              <g key={seg.label}>
                {/* 1. Background Segment Track (Dark faded version) */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeOpacity={0.12}
                  strokeDasharray={`${segLength} ${circumference - segLength}`}
                  strokeDashoffset={-currentOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />

                {/* 2. Foreground Active Progress Segment (Bright & Glowing) */}
                {completedLength > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={stroke}
                    strokeDasharray={`${completedLength} ${circumference - completedLength}`}
                    strokeDashoffset={-currentOffset}
                    strokeLinecap="round"
                    filter={`url(#${glowFilterId})`}
                    className="transition-all duration-500 ease-out"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Center Numbers with Divider */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-extrabold tracking-tight text-white leading-none">
            {centerValue}
          </span>
          <div className="w-8 h-[1px] bg-white/20 my-1" />
          <span className="text-xs font-semibold text-white/50 leading-none">
            {centerTotal}
          </span>
        </div>
      </div>

      {/* Difficulty Breakdown Text Labels */}
      <div className="flex flex-col gap-2.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2.5 text-sm font-semibold">
            {/* Color Bullet Dot */}
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: seg.color }}
            />
            {/* Text details */}
            <div className="flex items-baseline gap-2">
              <span className="text-white/65 font-medium">{seg.label}</span>
              <span className="text-white/45 text-xs">
                {seg.value}/{seg.total}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}