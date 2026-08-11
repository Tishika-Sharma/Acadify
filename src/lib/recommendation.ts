/**
 * Generates the one-line daily recommendation banner shown at the top of
 * the dashboard. Rules are evaluated in priority order — first match wins.
 */

export interface RecommendationInputs {
  capacityScore: number;
  nearestExamDaysAway: number | null; // null = no upcoming exam
  overdueTopicsCount: number;          // topics not studied in 3+ days
  recentPerceivedDifficulty: number[]; // last 2 days' difficulty ratings (1-5)
}

export function computeDailyRecommendation(inputs: RecommendationInputs): string {
  const { capacityScore, nearestExamDaysAway, overdueTopicsCount, recentPerceivedDifficulty } = inputs;

  // Rule 1 — exam pressure safety net takes priority over everything else.
  if (nearestExamDaysAway !== null && nearestExamDaysAway <= 2 && capacityScore < 50) {
    return "Reduce workload today — exam pressure is high, focus only on must-review topics.";
  }

  // Rule 2 — spaced repetition nudge, only when there's no immediate exam pressure.
  if (overdueTopicsCount >= 2 && (nearestExamDaysAway === null || nearestExamDaysAway > 3)) {
    return "Today, focus on revision, not new topics.";
  }

  // Rule 3 — high capacity, no near-term exam: good day to push into new material.
  if (capacityScore >= 70 && (nearestExamDaysAway === null || nearestExamDaysAway > 5)) {
    return "Today is a good day to learn something new.";
  }

  // Rule 4 — recent sessions have felt consistently hard; ease off deliberately.
  const avgDifficulty =
    recentPerceivedDifficulty.length > 0
      ? recentPerceivedDifficulty.reduce((a, b) => a + b, 0) / recentPerceivedDifficulty.length
      : 0;
  if (avgDifficulty >= 4) {
    return "Yesterday felt tough — today's plan leans easier on purpose.";
  }

  // Rule 5 — default fallback.
  return "Steady day — stick to today's plan.";
}