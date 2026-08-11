"use client";
import { useState } from "react";
import ProgressRing from "./ProgressRing";

interface SubjectCardProps {
  name: string;
  color: string;
  topics: number;
  breakdown: { easy: [number, number]; medium: [number, number]; hard: [number, number] };
}

export default function SubjectCard({ name, color, topics, breakdown }: SubjectCardProps) {
  const [hovered, setHovered] = useState(false);
  const doneTotal = breakdown.easy[0] + breakdown.medium[0] + breakdown.hard[0];
  const grandTotal = breakdown.easy[1] + breakdown.medium[1] + breakdown.hard[1];

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="rounded-2xl p-5 flex flex-col justify-between h-32 cursor-pointer"
        style={{ backgroundColor: color + "22", border: `1px solid ${color}55` }}
      >
        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: color }} />
        <div>
          <p className="font-bold">{name}</p>
          <p className="text-xs text-white/60">{topics} topics</p>
        </div>
      </div>

      {hovered && (
        <div className="absolute z-20 top-full mt-2 left-0 bg-[#14112B] border border-white/10 rounded-2xl p-5 shadow-xl">
          <p className="text-sm font-bold mb-3">{name} Progress</p>
          <ProgressRing
            centerValue={doneTotal}
            centerTotal={grandTotal}
            segments={[
              { label: "Easy", value: breakdown.easy[0], total: breakdown.easy[1], color: "#4ADE80" },
              { label: "Medium", value: breakdown.medium[0], total: breakdown.medium[1], color: "#FFB627" },
              { label: "Hard", value: breakdown.hard[0], total: breakdown.hard[1], color: "#FF6B5B" },
            ]}
          />
        </div>
      )}
    </div>
  );
}