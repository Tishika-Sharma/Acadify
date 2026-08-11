import { computeDailyBudgetMinutes } from "./capacity";

export interface TopicInput {
  topicId: string;
  subjectId: string;
  subjectName: string;
  topicName: string;
  chapter?: string;
  selfDifficulty: number;   // 1-5
  selfConfidence: number;   // 1-5
  quizScore: number | null; // 0-100
  status: "not_started" | "in_progress" | "done";
  subtopics?: Array<{ name: string; estimatedMinutes?: number; status: string }>;
  lastStudiedDate: Date | null;
  examDate: Date | null;
  weightage: number | null;
  customDurationMinutes?: number | null;
}

export interface ScheduledSession {
  subjectId: string;
  topicId: string;
  subjectName: string;
  topicName: string;
  subtopicName?: string;
  complexity: "easy" | "medium" | "hard";
  durationMinutes: number;
  reasonNote: string;
}

const DAYS_UNTIL_EXAM_WEIGHT = 5;
const WEIGHTAGE_WEIGHT = 2;
const CONFIDENCE_GAP_WEIGHT = 4;
const QUIZ_PENALTY_WEIGHT = 3;
const STALE_REVISION_WEIGHT = 2;
const STALE_THRESHOLD_DAYS = 3;

function daysUntil(date: Date | null): number {
  if (!date) return 999;
  const diffMs = new Date(date).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function daysSince(date: Date | null): number {
  if (!date) return 999;
  const diffMs = Date.now() - new Date(date).getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function computePriorityScore(topic: TopicInput): number {
  const daysLeft = daysUntil(topic.examDate);
  const examUrgency = (30 - Math.min(daysLeft, 30)) * DAYS_UNTIL_EXAM_WEIGHT;
  const weightageBoost = (topic.weightage ?? 1) * WEIGHTAGE_WEIGHT;
  const confidenceGap = (5 - topic.selfConfidence) * CONFIDENCE_GAP_WEIGHT;

  const quizPenalty =
    topic.quizScore !== null && topic.quizScore < 60
      ? (60 - topic.quizScore) / 10 * QUIZ_PENALTY_WEIGHT
      : 0;

  const staleBoost =
    daysSince(topic.lastStudiedDate) >= STALE_THRESHOLD_DAYS
      ? STALE_REVISION_WEIGHT * Math.min(daysSince(topic.lastStudiedDate), 14)
      : 0;

  return examUrgency + weightageBoost + confidenceGap + quizPenalty + staleBoost;
}

function resolveComplexity(topic: TopicInput): "easy" | "medium" | "hard" {
  if (topic.selfDifficulty <= 2) return "easy";
  if (topic.selfDifficulty <= 4) return "medium";
  return "hard";
}

function buildReasonNote(topic: TopicInput, subtopicName?: string): string {
  const exam = daysUntil(topic.examDate);
  const parts: string[] = [];

  if (exam <= 2 && topic.examDate) {
    return "🏆 2-Day Buffer: Full-Length Mock Test & Speed Revision";
  }

  if (subtopicName) {
    parts.push(`Focus Subtopic: ${subtopicName}`);
  }

  if (topic.quizScore !== null && topic.quizScore < 60) {
    parts.push(`Low Quiz Score (${topic.quizScore}%) Review`);
  } else if (topic.selfConfidence <= 2) {
    parts.push("Low Confidence Topic");
  }

  if (exam <= 7 && topic.examDate) {
    parts.push(`Exam in ${exam} day${exam === 1 ? "" : "s"}`);
  } else if (exam <= 20 && topic.examDate) {
    parts.push(`Paced Exam Prep (${exam}d remaining)`);
  }

  return parts.join(" • ") || "Paced Syllabus Coverage";
}

export function generateDailySessions(
  topics: TopicInput[],
  capacityScore: number,
  baseMaxMinutes: number
): ScheduledSession[] {
  const budget = computeDailyBudgetMinutes(capacityScore, baseMaxMinutes);
  if (budget <= 0) return [];

  // Separate uncompleted vs completed topics
  const uncompleted = topics.filter((t) => t.status !== "done");
  const completed = topics.filter((t) => t.status === "done");

  const rankedUncompleted = [...uncompleted].sort(
    (a, b) => computePriorityScore(b) - computePriorityScore(a)
  );

  const sessions: ScheduledSession[] = [];
  let usedMinutes = 0;

  // 1. Process uncompleted topics with Subtopic Chunking
  for (const topic of rankedUncompleted) {
    if (usedMinutes >= budget) break;

    const daysLeft = daysUntil(topic.examDate);
    const subtopics = topic.subtopics || [];
    const uncompletedSubtopics = subtopics.filter((st) => st.status !== "done");

    let duration = topic.customDurationMinutes || (topic.selfDifficulty === 1 ? 30 : topic.selfDifficulty === 2 ? 45 : topic.selfDifficulty === 3 ? 60 : topic.selfDifficulty === 4 ? 90 : 120);

    // Subtopic Chunking: if topic has multiple subtopics, pick the next 1-2 uncompleted
    let targetSubtopicName: string | undefined = undefined;
    let displayTopicName = topic.topicName;

    if (uncompletedSubtopics.length > 0) {
      targetSubtopicName = uncompletedSubtopics[0].name;
      displayTopicName = `${topic.topicName} (${targetSubtopicName})`;
      // Allocate proportional time per subtopic chunk (~30-45 mins)
      duration = Math.min(duration, 45);
    }

    if (usedMinutes + duration > budget && sessions.length > 0) continue;

    const complexity = resolveComplexity(topic);
    const reasonNote = buildReasonNote(topic, targetSubtopicName);

    sessions.push({
      subjectId: topic.subjectId,
      topicId: topic.topicId,
      subjectName: topic.subjectName,
      topicName: displayTopicName,
      subtopicName: targetSubtopicName,
      complexity,
      durationMinutes: duration,
      reasonNote,
    });

    usedMinutes += duration;
  }

  // 2. If budget remains and all/most new topics are scheduled, generate Revision & PYQs sessions
  if (usedMinutes < budget && (sessions.length === 0 || uncompleted.length < 3)) {
    const revisionCandidates = [...completed, ...uncompleted].sort(
      (a, b) => daysSince(b.lastStudiedDate) - daysSince(a.lastStudiedDate)
    );

    for (const topic of revisionCandidates) {
      if (usedMinutes >= budget) break;
      const duration = 45;
      if (usedMinutes + duration > budget && sessions.length > 0) continue;

      const daysLeft = daysUntil(topic.examDate);
      const isBufferDays = daysLeft <= 2 && topic.examDate;

      sessions.push({
        subjectId: topic.subjectId,
        topicId: topic.topicId,
        subjectName: topic.subjectName,
        topicName: isBufferDays
          ? `🏆 ${topic.subjectName} — Full Mock Test & Formula Speed Revision`
          : `🧩 ${topic.subjectName} — PYQ Practice & Active Recall (${topic.topicName})`,
        subtopicName: undefined,
        complexity: "medium",
        durationMinutes: duration,
        reasonNote: isBufferDays
          ? "2-Day Pre-Exam Final Buffer: Full-Length Practice Test"
          : "PYQ Problem Solving & Concept Reinforcement",
      });

      usedMinutes += duration;
    }
  }

  return sessions;
}