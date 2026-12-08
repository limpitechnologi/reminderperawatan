import { QUIZ_QUESTIONS, type QuizOptionKey } from "@/lib/quiz";

/**
 * Kunci jawaban resmi peneliti / pengelola web.
 * Jangan diimpor ke komponen klien pasien saat mengerjakan kuis.
 */
export const QUIZ_ANSWER_KEY: Record<number, QuizOptionKey> = {
  1: "A",
  2: "A",
  3: "A",
  4: "A",
  5: "A",
  6: "B",
  7: "A",
  8: "B",
  9: "A",
  10: "A",
};

export function gradeQuizSubmission(answers: Record<string, string>) {
  let score = 0;
  for (const q of QUIZ_QUESTIONS) {
    const selected = answers[String(q.id)];
    if (selected && selected === QUIZ_ANSWER_KEY[q.id]) {
      score += 1;
    }
  }
  return {
    score,
    totalQuestions: QUIZ_QUESTIONS.length,
  };
}
