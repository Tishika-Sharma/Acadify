"use client";

import { useState } from "react";
import {
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  Target,
  X,
  Loader2,
  AlertCircle,
  FileText,
} from "lucide-react";

interface ExamDateModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: any[];
  userId: string;
  onSaved: () => void;
}

export default function ExamDateModal({
  isOpen,
  onClose,
  subjects,
  userId,
  onSaved,
}: ExamDateModalProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects[0]?._id || ""
  );
  const [examDate, setExamDate] = useState<string>("");
  const [targetScore, setTargetScore] = useState<string>("90%+");
  const [examNotes, setExamNotes] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentSubject = subjects.find((s) => s._id === selectedSubjectId) || subjects[0];

  const handleSelectSubject = (sub: any) => {
    setSelectedSubjectId(sub._id);
    setExamDate(sub.examDate ? new Date(sub.examDate).toISOString().split("T")[0] : "");
    setTargetScore(sub.targetScore || "90%+");
    setExamNotes(sub.examNotes || "");
    setError(null);
    setSuccessMsg(null);
  };

  const handleSaveExamDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId) {
      setError("Please select a subject.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/subjects/exam-date", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          examDate: examDate || null,
          targetScore,
          examNotes,
          userId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save exam target date");
      }

      setSuccessMsg(`Exam date and target planner set for ${currentSubject?.name || "Subject"}`);
      setTimeout(() => {
        onSaved();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Days remaining calculation
  const getDaysRemaining = (dateStr: string | Date | null | undefined) => {
    if (!dateStr) return null;
    const exam = new Date(dateStr);
    if (isNaN(exam.getTime())) return null;

    const examMidnight = typeof dateStr === "string" && dateStr.includes("-")
      ? new Date(parseInt(dateStr.split("-")[0]), parseInt(dateStr.split("-")[1]) - 1, parseInt(dateStr.split("-")[2]))
      : new Date(exam.getUTCFullYear(), exam.getUTCMonth(), exam.getUTCDate());

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffMs = examMidnight.getTime() - todayMidnight.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  };

  const daysRem = getDaysRemaining(examDate);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#0F0F12] border border-white/[0.08] rounded-3xl p-7 shadow-2xl shadow-violet-950/40 text-white overflow-hidden space-y-6">
        {/* Ambient glow accent */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-600/30 shrink-0">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-xl tracking-tight text-white">
              Target Exam Planner & Countdown
            </h2>
            <p className="text-xs text-white/50">
              Set test dates for your active subjects to build a daily revision & learning schedule until exam day.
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

        {/* Select Subject Tabs */}
        <div>
          <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wider">
            Select Active Subject:
          </label>
          <div className="flex flex-wrap gap-2">
            {subjects.map((sub: any) => {
              const isSelected = (selectedSubjectId || subjects[0]?._id) === sub._id;
              const subDays = sub.examDate ? getDaysRemaining(new Date(sub.examDate).toISOString().split("T")[0]) : null;

              return (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => handleSelectSubject(sub)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                    isSelected
                      ? "bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/30"
                      : "bg-white/[0.02] text-white/60 hover:text-white border-white/[0.06]"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.color || "#8B5CF6" }} />
                  {sub.name}
                  {subDays !== null && (
                    <span className="text-[10px] bg-black/40 px-1.5 py-0.5 rounded text-violet-300 font-mono">
                      {subDays}d
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSaveExamDate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                Exam / Test Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                required
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                Target Score Goal
              </label>
              <div className="relative">
                <Target className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  value={targetScore}
                  onChange={(e) => setTargetScore(e.target.value)}
                  placeholder="e.g. 95% / Grade A+"
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-9 pr-3.5 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {daysRem !== null && (
            <div className="p-3.5 rounded-2xl bg-violet-950/30 border border-violet-700/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-bold text-white">
                  Countdown to {currentSubject?.name || "Exam"}:
                </span>
              </div>
              <span className="text-sm font-black text-violet-300 font-mono bg-violet-900/40 px-3 py-1 rounded-xl border border-violet-500/30">
                {daysRem > 0 ? `${daysRem} Days Remaining` : daysRem === 0 ? "EXAM IS TODAY!" : "Exam Passed"}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
              Revision Notes & Strategy
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <textarea
                rows={2}
                value={examNotes}
                onChange={(e) => setExamNotes(e.target.value)}
                placeholder="e.g. Focus extra time on numerical problem sets and NCERT exemplar questions."
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-9 pr-3.5 text-xs text-white placeholder-white/20 focus:outline-none transition-all resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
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
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-violet-600/30 flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Exam Target & Recalibrate Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
