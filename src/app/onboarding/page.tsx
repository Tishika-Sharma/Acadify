"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface TopicDraft {
  name: string;
  selfDifficulty: number;
  selfConfidence: number;
}

interface SubjectDraft {
  name: string;
  examDate: string; // yyyy-mm-dd from <input type="date">
  weightage: number;
  topics: TopicDraft[];
}

export default function OnboardingPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<SubjectDraft[]>([
    { name: "", examDate: "", weightage: 3, topics: [{ name: "", selfDifficulty: 3, selfConfidence: 3 }] },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateSubject(i: number, patch: Partial<SubjectDraft>) {
    setSubjects((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }

  function updateTopic(subjectIdx: number, topicIdx: number, patch: Partial<TopicDraft>) {
    setSubjects((prev) =>
      prev.map((s, idx) =>
        idx !== subjectIdx
          ? s
          : { ...s, topics: s.topics.map((t, tIdx) => (tIdx === topicIdx ? { ...t, ...patch } : t)) }
      )
    );
  }

  function addSubject() {
    setSubjects((prev) => [
      ...prev,
      { name: "", examDate: "", weightage: 3, topics: [{ name: "", selfDifficulty: 3, selfConfidence: 3 }] },
    ]);
  }

  function addTopic(subjectIdx: number) {
    setSubjects((prev) =>
      prev.map((s, idx) =>
        idx !== subjectIdx
          ? s
          : { ...s, topics: [...s.topics, { name: "", selfDifficulty: 3, selfConfidence: 3 }] }
      )
    );
  }

  function removeSubject(i: number) {
    setSubjects((prev) => prev.filter((_, idx) => idx !== i));
  }

  function removeTopic(subjectIdx: number, topicIdx: number) {
    setSubjects((prev) =>
      prev.map((s, idx) =>
        idx !== subjectIdx ? s : { ...s, topics: s.topics.filter((_, tIdx) => tIdx !== topicIdx) }
      )
    );
  }

  async function handleSubmit() {
    setError(null);

    // Basic validation before hitting the API — cheap to check client-side
    const invalid = subjects.some((s) => !s.name.trim() || s.topics.some((t) => !t.name.trim()));
    if (invalid) {
      setError("Every subject and topic needs a name before you continue.");
      return;
    }

    setSubmitting(true);
    try {
      for (const subject of subjects) {
        const res = await fetch("/api/subjects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: subject.name,
            weightage: subject.weightage,
            examDate: subject.examDate || null,
            topics: subject.topics.map((t) => ({
              name: t.name,
              selfDifficulty: t.selfDifficulty,
              selfConfidence: t.selfConfidence,
              quizScore: null,
              status: "not_started",
              lastStudiedDate: null,
            })),
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Failed to save subject "${subject.name}"`);
        }
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong saving your subjects.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF8F0] px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-[#211C3D] mb-2">Let's set up your subjects</h1>
      <p className="text-[#211C3D]/70 mb-8">Add each subject, its exam date, and the topics inside it.</p>

      {subjects.map((subject, sIdx) => (
        <div key={sIdx} className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <input
              type="text"
              placeholder="Subject name (e.g. Physics)"
              value={subject.name}
              onChange={(e) => updateSubject(sIdx, { name: e.target.value })}
              className="text-lg font-semibold border-b border-gray-300 focus:outline-none focus:border-[#FF6B5B] pb-1 flex-1 mr-4"
            />
            {subjects.length > 1 && (
              <button onClick={() => removeSubject(sIdx)} className="text-sm text-red-500">
                Remove
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className="text-sm text-[#211C3D]/70">
              Exam date
              <input
                type="date"
                value={subject.examDate}
                onChange={(e) => updateSubject(sIdx, { examDate: e.target.value })}
                className="block w-full border rounded-lg p-2 mt-1"
              />
            </label>
            <label className="text-sm text-[#211C3D]/70">
              Weightage (1-5)
              <input
                type="number"
                min={1}
                max={5}
                value={subject.weightage}
                onChange={(e) => updateSubject(sIdx, { weightage: Number(e.target.value) })}
                className="block w-full border rounded-lg p-2 mt-1"
              />
            </label>
          </div>

          <p className="text-sm font-medium text-[#211C3D] mb-2">Topics</p>
          {subject.topics.map((topic, tIdx) => (
            <div key={tIdx} className="flex items-center gap-3 mb-3">
              <input
                type="text"
                placeholder="Topic name"
                value={topic.name}
                onChange={(e) => updateTopic(sIdx, tIdx, { name: e.target.value })}
                className="border rounded-lg p-2 flex-1"
              />
              <label className="text-xs text-[#211C3D]/60">
                Difficulty
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={topic.selfDifficulty}
                  onChange={(e) => updateTopic(sIdx, tIdx, { selfDifficulty: Number(e.target.value) })}
                />
              </label>
              <label className="text-xs text-[#211C3D]/60">
                Confidence
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={topic.selfConfidence}
                  onChange={(e) => updateTopic(sIdx, tIdx, { selfConfidence: Number(e.target.value) })}
                />
              </label>
              {subject.topics.length > 1 && (
                <button onClick={() => removeTopic(sIdx, tIdx)} className="text-red-500 text-xs">
                  ✕
                </button>
              )}
            </div>
          ))}
          <button onClick={() => addTopic(sIdx)} className="text-sm text-[#FF6B5B] font-medium">
            + Add topic
          </button>
        </div>
      ))}

      <button onClick={addSubject} className="text-[#211C3D] font-medium mb-8 block">
        + Add another subject
      </button>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="bg-[#FF6B5B] text-white px-8 py-4 rounded-full font-semibold disabled:opacity-50"
      >
        {submitting ? "Saving..." : "Save and go to dashboard"}
      </button>
    </main>
  );
}