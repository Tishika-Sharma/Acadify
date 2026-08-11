"use client";

import { useState } from "react";
import {
  HeartPulse,
  Sparkles,
  Smile,
  Meh,
  Frown,
  Zap,
  Moon,
  CheckSquare,
  Square,
  RefreshCw,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface MentalHealthModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  activeSubjects: any[];
  todayPlanDay: any;
  onSaved: () => void;
}

export default function MentalHealthModal({
  isOpen,
  onClose,
  userId,
  activeSubjects,
  todayPlanDay,
  onSaved,
}: MentalHealthModalProps) {
  const [mood, setMood] = useState<"energized" | "focused" | "neutral" | "anxious" | "exhausted">("focused");
  const [stressLevel, setStressLevel] = useState<number>(2);
  const [sleepHours, setSleepHours] = useState<number>(7.5);

  // Today's topics / sessions state
  const plannedSessions = todayPlanDay?.sessions || [];
  const [completedTopicNames, setCompletedTopicNames] = useState<string[]>(
    plannedSessions.filter((s: any) => s.status === "done").map((s: any) => s.topicName)
  );

  const [revisionTopicNames, setRevisionTopicNames] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  // Flatten all section topics from active subjects
  const allActiveTopics = activeSubjects.flatMap((s: any) =>
    (s.topics || []).map((t: any) => ({
      subjectName: s.name,
      topicName: t.name,
    }))
  );

  const toggleCompletedTopic = (topicName: string) => {
    setCompletedTopicNames((prev) =>
      prev.includes(topicName)
        ? prev.filter((name) => name !== topicName)
        : [...prev, topicName]
    );
  };

  const toggleRevisionTopic = (topicName: string) => {
    setRevisionTopicNames((prev) =>
      prev.includes(topicName)
        ? prev.filter((name) => name !== topicName)
        : [...prev, topicName]
    );
  };

  const handleSubmitCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/checkin/mental-health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          mood,
          stressLevel,
          sleepHours,
          completedTopicNames,
          revisionTopicNames,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save mental health check-in");
      }

      setSuccessMsg("Mental health & progress check-in saved!");
      setTimeout(() => {
        onSaved();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0F0F12] border border-white/[0.08] rounded-3xl p-7 shadow-2xl shadow-violet-950/40 text-white max-h-[90vh] overflow-y-auto space-y-6">
        {/* Glow accent */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center shadow-lg shadow-pink-600/30 shrink-0">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-xl tracking-tight text-white">
              Daily Mental Health & Progress Check-in
            </h2>
            <p className="text-xs text-white/50">
              Calibrate your daily study routine based on your mood, stress level, sleep, and completed topics.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2.5 text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitCheckin} className="space-y-6">
          {/* SECTION 1: MOOD TRACKER */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
              1. How are you feeling right now? (Mood)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: "energized", label: "Energized", icon: Zap, color: "text-amber-400" },
                { id: "focused", label: "Focused", icon: Smile, color: "text-emerald-400" },
                { id: "neutral", label: "Balanced", icon: Meh, color: "text-blue-400" },
                { id: "anxious", label: "Stressed", icon: Frown, color: "text-pink-400" },
                { id: "exhausted", label: "Exhausted", icon: Moon, color: "text-purple-400" },
              ].map((m) => {
                const IconComp = m.icon;
                const isSelected = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id as any)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col items-center gap-1.5 text-center ${
                      isSelected
                        ? "bg-violet-950/60 border-violet-500 shadow-md shadow-violet-950/50 text-white"
                        : "bg-white/[0.02] border-white/[0.06] text-white/50 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <IconComp className={`w-5 h-5 ${m.color}`} />
                    <span className="text-[11px] font-bold">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: STRESS & SLEEP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
                  2. Stress Level (1 to 5)
                </label>
                <span className="text-xs font-mono font-bold text-violet-400">
                  Level {stressLevel} / 5
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={stressLevel}
                onChange={(e) => setStressLevel(parseInt(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-white/30 mt-1 font-semibold">
                <span>Low / Relaxed</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                3. Sleep Hours Last Night
              </label>
              <div className="relative">
                <Moon className="absolute left-3.5 top-3 w-4 h-4 text-white/40" />
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="16"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-white placeholder-white/20 focus:outline-none transition-all font-mono"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: WHAT ALL HAVE YOU ALREADY DONE TODAY? */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
              4. What all have you already completed from today's planner?
            </label>
            {plannedSessions.length === 0 ? (
              <p className="text-xs text-white/40 italic p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                No study sessions generated for today yet.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {plannedSessions.map((sess: any) => {
                  const isDone = completedTopicNames.includes(sess.topicName);
                  return (
                    <div
                      key={sess._id}
                      onClick={() => toggleCompletedTopic(sess.topicName)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                        isDone
                          ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-300"
                          : "bg-white/[0.02] border-white/[0.05] text-white/70 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isDone ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-white/30 shrink-0" />
                        )}
                        <div>
                          <span className="font-bold">{sess.subjectName}</span> – {sess.topicName}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-white/40">{sess.durationMinutes}m</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 4: WHAT ALL DO YOU NEED TO REVISE? */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider flex items-center justify-between">
              <span>5. What topics do you need to revise?</span>
              <span className="text-[10px] text-violet-400 font-normal">Select topics for spaced repetition</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
              {allActiveTopics.slice(0, 10).map((t, idx) => {
                const isRevisionNeeded = revisionTopicNames.includes(t.topicName);
                return (
                  <div
                    key={idx}
                    onClick={() => toggleRevisionTopic(t.topicName)}
                    className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-2 text-xs ${
                      isRevisionNeeded
                        ? "bg-violet-950/40 border-violet-500 text-violet-300"
                        : "bg-white/[0.02] border-white/[0.05] text-white/60 hover:text-white"
                    }`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isRevisionNeeded ? "text-violet-400 animate-spin-slow" : "text-white/30"}`} />
                    <span className="truncate">{t.topicName}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.05]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-white/60 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-pink-600/30 flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Mental Health & Recalibrate Routine"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
