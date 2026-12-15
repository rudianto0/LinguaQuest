export const XP_REWARDS = {
  lesson: 20,
  perfectLesson: 10,
  unitExam: 50,
  review: 15,
  toeflMini: 40,
  toeflFull: 100,
  toeflPractice: 15,
  placement: 0,
  vocabStudy: 10,
  vocabQuiz: 15,
  listeningSession: 15,
  minigameParticipant: 25,
  minigameChampion: 40,
} as const;

export function dailyGoalLabel(goalXp: number): string {
  const map: Record<number, string> = { 20: "Santai", 40: "Reguler", 60: "Serius", 100: "Intensif" };
  return map[goalXp] ?? "Custom";
}

export function recommendedGoalMinutes(goalXp: number): number {
  const map: Record<number, number> = { 20: 5, 40: 10, 60: 15, 100: 25 };
  return map[goalXp] ?? 10;
}
