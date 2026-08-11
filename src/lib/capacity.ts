/**
 * Computes a 0-100 "capacity score" for a given day, representing how much
 * study load the student can realistically handle based on their physical
 * and mental state. Used as a fallback whenever no trained ML model exists
 * yet (Phase 4b), or when there isn't enough data (<14 samples) to trust one.
 *
 * Formula weights (documented so they're easy to tune later):
 *   - Sleep contributes up to 40 points (most heavily weighted — sleep debt
 *     has the largest real effect on usable study capacity)
 *   - Mood contributes up to 25 points
 *   - Stress contributes up to 25 points (inverted — higher stress = lower capacity)
 *   - Adequate water intake contributes a flat 5 points
 *   - Exercise contributes a flat 5 points
 * Total is clamped to [0, 100].
 */

export interface CapacityInputs {
  sleepHours: number;
  mood: number;         // 1-5
  stressLevel: number;  // 1-5
  waterIntake?: number | null; // glasses of water
  exercised?: boolean;
}

// Threshold for "adequate" water intake — 6 glasses/day is a reasonable
// baseline; tune this if you want a stricter or looser bar.
const ADEQUATE_WATER_GLASSES = 6;

// Sleep is scored against an 8-hour target; hours beyond 8 don't add
// extra points (oversleeping isn't a substitute for more capacity).
const TARGET_SLEEP_HOURS = 8;

export function computeHeuristicCapacity(inputs: CapacityInputs): number {
  const { sleepHours, mood, stressLevel, waterIntake, exercised } = inputs;

  const sleepScore = Math.min(sleepHours / TARGET_SLEEP_HOURS, 1) * 40;
  const moodScore = (mood / 5) * 25;
  const stressScore = ((6 - stressLevel) / 5) * 25; // invert: low stress = high score
  const waterScore = (waterIntake ?? 0) >= ADEQUATE_WATER_GLASSES ? 5 : 0;
  const exerciseScore = exercised ? 5 : 0;

  const total = sleepScore + moodScore + stressScore + waterScore + exerciseScore;

  return Math.max(0, Math.min(100, Math.round(total)));
}

/**
 * Converts a capacity score into a usable daily study-time budget in minutes.
 * baseMaxMinutes represents the student's stated realistic max study time
 * on a "full capacity" (100) day — scaled down proportionally on lower days.
 */
export function computeDailyBudgetMinutes(
  capacityScore: number,
  baseMaxMinutes: number,
  floorMinutes: number = 30
): number {
  const scaled = Math.round(baseMaxMinutes * (capacityScore / 100));
  return Math.max(floorMinutes, scaled);
}