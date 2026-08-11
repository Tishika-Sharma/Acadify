export const DEMO_USER_ID = "demo-user-1"; // swap for real auth later — single source of truth

// Deterministic color assignment — cycles through this fixed set so every
// subject gets one signature color, no repeats until the list wraps.
export const SUBJECT_COLOR_PALETTE = [
  "#3B1F4D", // Deep Plum
  "#1E2356", // Deep Indigo
  "#1B3B2E", // Deep Forest
  "#4A2418", // Deep Rust
  "#4A1023", // Deep Burgundy
];

export function assignSubjectColor(existingSubjectCount: number): string {
  return SUBJECT_COLOR_PALETTE[existingSubjectCount % SUBJECT_COLOR_PALETTE.length];
}

// Default realistic daily study ceiling in minutes — used until the user
// sets their own in onboarding (see baseMaxMinutes field below).
export const DEFAULT_BASE_MAX_MINUTES = 180;