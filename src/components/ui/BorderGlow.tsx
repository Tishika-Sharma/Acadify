"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string; // hex or CSS color
  durationSeconds?: number;
}

export default function BorderGlow({
  children,
  className,
  glowColor = "#8B5CF6", // default violet
  durationSeconds = 6,
}: BorderGlowProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-[1.5px] bg-white/[0.05] transition-all duration-300 shadow-xl",
        className
      )}
    >
      {/* Dynamic CSS Keyframes for rotating conic border */}
      <style jsx global>{`
        @keyframes border-glow-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-border-glow {
          animation: border-glow-spin var(--glow-duration, 6s) linear infinite;
        }
      `}</style>

      {/* Rotating gradient background layer acting as the border glow track */}
      <div
        className="absolute -inset-[200%] pointer-events-none animate-border-glow"
        style={
          {
            background: `conic-gradient(from 90deg at 50% 50%, transparent 40%, ${glowColor} 50%, transparent 60%)`,
            "--glow-duration": `${durationSeconds}s`,
          } as React.CSSProperties
        }
      />

      {/* Inner card container masking the rotating background */}
      <div className="relative bg-[#0E0E10]/95 rounded-[15px] p-6 w-full h-full z-10 flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
}
