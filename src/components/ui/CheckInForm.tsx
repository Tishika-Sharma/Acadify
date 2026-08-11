"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckInForm() {
  const router = useRouter();
  const [sleepHours, setSleepHours] = useState(7);
  const [mood, setMood] = useState(3);
  const [stressLevel, setStressLevel] = useState(3);
  const [waterIntake, setWaterIntake] = useState(4);
  const [exercised, setExercised] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sleepHours, mood, stressLevel, waterIntake, exercised }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to save check-in.");
      }
      // refresh the dashboard's server-fetched data
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#141416] border border-neutral-800/80 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-white text-base tracking-tight">Daily Check-in</h3>
        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/20">
          Track Daily
        </span>
      </div>

      <div className="space-y-4">
        {/* Sleep Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-white/60">Sleep Hours</span>
            <span className="text-xs font-bold text-[#FF6B5B] bg-[#FF6B5B]/10 px-2 py-0.5 rounded border border-[#FF6B5B]/10">
              {sleepHours} hrs
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={0.5}
            value={sleepHours}
            onChange={(e) => setSleepHours(Number(e.target.value))}
            className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B5B] focus:outline-none"
          />
        </div>

        {/* Mood Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-white/60">Mood (1-5)</span>
            <span className="text-xs font-bold text-[#FF6B5B] bg-[#FF6B5B]/10 px-2 py-0.5 rounded border border-[#FF6B5B]/10">
              {mood === 1 && "😢 Low"}
              {mood === 2 && "😕 Meh"}
              {mood === 3 && "😐 Good"}
              {mood === 4 && "🙂 Happy"}
              {mood === 5 && "🤩 Amazing"}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
            className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B5B] focus:outline-none"
          />
        </div>

        {/* Stress Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-white/60">Stress (1-5)</span>
            <span className="text-xs font-bold text-[#FF6B5B] bg-[#FF6B5B]/10 px-2 py-0.5 rounded border border-[#FF6B5B]/10">
              {stressLevel === 1 && "😌 Chill"}
              {stressLevel === 2 && "🙂 Mild"}
              {stressLevel === 3 && "😐 Moderate"}
              {stressLevel === 4 && "😰 High"}
              {stressLevel === 5 && "🔥 Severe"}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={stressLevel}
            onChange={(e) => setStressLevel(Number(e.target.value))}
            className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B5B] focus:outline-none"
          />
        </div>

        {/* Water Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-white/60">Water Intake</span>
            <span className="text-xs font-bold text-[#FF6B5B] bg-[#FF6B5B]/10 px-2 py-0.5 rounded border border-[#FF6B5B]/10">
              {waterIntake} glasses
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            value={waterIntake}
            onChange={(e) => setWaterIntake(Number(e.target.value))}
            className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FF6B5B] focus:outline-none"
          />
        </div>

        {/* Exercised Checkbox */}
        <label className="flex items-center gap-3 text-sm text-white/70 select-none cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={exercised}
            onChange={(e) => setExercised(e.target.checked)}
            className="w-4 h-4 rounded border-neutral-700 bg-neutral-800 text-[#FF6B5B] accent-[#FF6B5B] focus:ring-0 focus:ring-offset-0 cursor-pointer"
          />
          <span className="text-xs font-semibold text-white/60">Exercised today</span>
        </label>
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full bg-[#FF6B5B] hover:bg-[#FF8A65] text-white py-3 rounded-xl font-bold text-sm transition-all duration-300 disabled:opacity-50 hover:shadow-[0_0_20px_rgba(255,107,91,0.4)]"
      >
        {submitting ? "Saving Check-in..." : "Save check-in"}
      </button>
    </div>
  );
}