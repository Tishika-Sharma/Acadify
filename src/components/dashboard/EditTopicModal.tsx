"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Edit3, Trash2, Plus, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";

interface EditTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectId: string;
  subjectName: string;
  topic: any;
  userId: string;
  onSaved: () => void;
}

export default function EditTopicModal({
  isOpen,
  onClose,
  subjectId,
  subjectName,
  topic,
  userId,
  onSaved,
}: EditTopicModalProps) {
  const [topicName, setTopicName] = useState("");
  const [difficulty, setDifficulty] = useState<number>(3);
  const [subtopicList, setSubtopicList] = useState<string[]>([]);
  const [newSubtopicInput, setNewSubtopicInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (topic) {
      setTopicName(topic.name || "");
      setDifficulty(topic.selfDifficulty || 3);
      setSubtopicList(topic.subtopics?.map((st: any) => st.name) || []);
      setNewSubtopicInput("");
      setError(null);
    }
  }, [topic]);

  if (!isOpen || !topic) return null;

  const handleAddSubtopic = () => {
    if (!newSubtopicInput.trim()) return;
    const added = newSubtopicInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "" && !subtopicList.includes(s));

    setSubtopicList((prev) => [...prev, ...added]);
    setNewSubtopicInput("");
  };

  const handleRemoveSubtopic = (indexToRemove: number) => {
    setSubtopicList((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim()) {
      setError("Topic title is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/subjects/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_topic",
          userId,
          subjectId,
          topicId: topic._id,
          topicName: topic.name,
          newTopicName: topicName,
          difficulty,
          subtopics: subtopicList,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update topic");
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0F0F12] border border-white/[0.08] rounded-3xl p-6 shadow-2xl text-white space-y-5 overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Edit Chapter & Subtopics</h3>
              <p className="text-xs text-white/50">{subjectName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Topic Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
              Topic Title
            </label>
            <input
              type="text"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
            />
          </div>

          {/* Perceived Difficulty Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
              Perceived Difficulty & Duration Block
            </label>
            <div className="grid grid-cols-5 gap-1.5 bg-white/[0.02] p-1.5 rounded-2xl border border-white/[0.06]">
              {[
                { level: 1, label: "Very Easy", time: "30m" },
                { level: 2, label: "Easy", time: "45m" },
                { level: 3, label: "Moderate", time: "60m" },
                { level: 4, label: "Hard", time: "90m" },
                { level: 5, label: "Lengthy", time: "120m" },
              ].map((d) => (
                <button
                  key={d.level}
                  type="button"
                  onClick={() => setDifficulty(d.level)}
                  className={`py-2 px-1 text-center rounded-xl transition-all cursor-pointer border ${
                    difficulty === d.level
                      ? "bg-violet-600 border-violet-500 text-white font-bold shadow-lg shadow-violet-600/30"
                      : "bg-transparent border-transparent text-white/40 hover:text-white"
                  }`}
                >
                  <span className="block text-[11px] font-extrabold">{d.level}★</span>
                  <span className="block text-[9px] truncate opacity-80">{d.time}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subtopics Manager */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
              Manage Subtopics Checklist ({subtopicList.length})
            </label>

            {/* Subtopics Chips */}
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
              {subtopicList.map((st, idx) => (
                <div
                  key={st + idx}
                  className="bg-violet-950/40 border border-violet-500/30 text-violet-200 text-xs px-3 py-1 rounded-xl flex items-center gap-2 font-medium"
                >
                  <span>{st}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtopic(idx)}
                    className="text-violet-400 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {subtopicList.length === 0 && (
                <span className="text-xs text-white/30 italic">No subtopics added yet.</span>
              )}
            </div>

            {/* Add Subtopic Input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Type subtopic name or comma-separated list..."
                value={newSubtopicInput}
                onChange={(e) => setNewSubtopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtopic();
                  }
                }}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2 px-3 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleAddSubtopic}
                className="bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-bold px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1 border border-white/[0.08]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.06]">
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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
