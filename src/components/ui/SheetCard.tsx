"use client";

import { Loader2 } from "lucide-react";

interface SheetCardProps {
  id: string;
  name: string;
  description: string;
  category: "DSA Sheets" | "Interview Experience" | "Core CS Subjects" | "System Design";
  accentColor: string;
  isTracked: boolean;
  loading: boolean;
  onTrackToggle: (id: string, action: "track" | "untrack") => void;
}

export default function SheetCard({
  id,
  name,
  description,
  category,
  accentColor,
  isTracked,
  loading,
  onTrackToggle,
}: SheetCardProps) {
  // Compute semi-transparent background color for buttons based on accentColor
  const darkBgColor = `${accentColor}1C`; // ~11% opacity for the dark-accent style

  const handleTrackClick = () => {
    if (loading) return;
    onTrackToggle(id, isTracked ? "untrack" : "track");
  };

  const isDsaStyle = category !== "Core CS Subjects";

  return (
    <div className="bg-[#141416] border border-neutral-800/80 rounded-2xl p-5 flex flex-col justify-between h-40 hover:border-neutral-700/80 transition-all duration-300 shadow-md group">
      {/* Upper Content */}
      <div className="flex gap-3">
        {/* Left vertical Accent line */}
        <div
          className="w-[3px] rounded-full self-stretch shrink-0"
          style={{ backgroundColor: accentColor }}
        />
        {/* Text content */}
        <div className="flex-1 space-y-1">
          <h4 className="font-bold text-white text-sm group-hover:text-white/95 transition-colors">
            {name}
          </h4>
          <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-4">
        {isDsaStyle ? (
          // Two side-by-side buttons
          <div className="grid grid-cols-2 gap-2.5">
            <button
              className="py-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-200"
              style={{ backgroundColor: darkBgColor, color: accentColor }}
            >
              Sheet
            </button>
            <button
              onClick={handleTrackClick}
              disabled={loading}
              className="py-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5"
              style={
                isTracked
                  ? { backgroundColor: accentColor, color: "#141416" }
                  : { backgroundColor: darkBgColor, color: accentColor }
              }
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isTracked ? (
                "Tracked"
              ) : (
                "Track"
              )}
            </button>
          </div>
        ) : (
          // Single full-width Outline button for Core CS Subjects
          <button
            onClick={handleTrackClick}
            disabled={loading}
            className="w-full py-2 px-3 rounded-lg text-xs font-bold border transition-all duration-200 flex items-center justify-center gap-2 hover:bg-neutral-800/50"
            style={
              isTracked
                ? {
                    borderColor: accentColor,
                    color: accentColor,
                    backgroundColor: `${accentColor}0A`,
                  }
                : {
                    borderColor: "#2D2D35",
                    color: "#FFFFFF",
                  }
            }
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isTracked ? (
              "Resume Learning"
            ) : (
              "Start Learning"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
