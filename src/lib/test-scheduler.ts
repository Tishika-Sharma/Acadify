import { computeHeuristicCapacity, computeDailyBudgetMinutes } from "./capacity";
import { generateDailySessions, TopicInput } from "./scheduler";
import { computeDailyRecommendation } from "./recommendation";

const capacity = computeHeuristicCapacity({
  sleepHours: 6,
  mood: 3,
  stressLevel: 4,
  waterIntake: 4,
  exercised: false,
});
console.log("Capacity score:", capacity);

const dummyTopics: TopicInput[] = [
  {
    topicId: "1", subjectId: "s1", subjectName: "Physics", topicName: "Rotational Motion",
    selfDifficulty: 5, selfConfidence: 2, quizScore: 45, status: "in_progress",
    lastStudiedDate: null, examDate: new Date(Date.now() + 3 * 86400000), weightage: 4,
  },
  {
    topicId: "2", subjectId: "s2", subjectName: "Biology", topicName: "Cell Division",
    selfDifficulty: 2, selfConfidence: 4, quizScore: 85, status: "done",
    lastStudiedDate: new Date(Date.now() - 5 * 86400000), examDate: null, weightage: 2,
  },
];

const sessions = generateDailySessions(dummyTopics, capacity, 120);
console.log("Sessions:", JSON.stringify(sessions, null, 2));

const recommendation = computeDailyRecommendation({
  capacityScore: capacity,
  nearestExamDaysAway: 3,
  overdueTopicsCount: 1,
  recentPerceivedDifficulty: [4, 5],
});
console.log("Recommendation:", recommendation);