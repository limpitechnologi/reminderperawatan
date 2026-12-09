import { prisma } from "@/lib/prisma";
import { QUIZ_QUESTIONS, type QuizOptionKey } from "@/lib/quiz";
import { QUIZ_ANSWER_KEY } from "@/lib/quiz-answer-key";

export interface QuizOptionItem {
  key: QuizOptionKey;
  label: string;
}

export interface PublicQuizQuestionDTO {
  id: number;
  orderNumber: number;
  question: string;
  options: QuizOptionItem[];
}

export interface AdminQuizQuestionDTO extends PublicQuizQuestionDTO {
  correctOption: QuizOptionKey;
  isActive: boolean;
}

function normalizeOptions(raw: unknown): QuizOptionItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { key: string; label: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { key?: unknown }).key === "string" &&
        typeof (item as { label?: unknown }).label === "string"
    )
    .map((item) => ({
      key: item.key as QuizOptionKey,
      label: item.label,
    }));
}

function getFallbackAdminQuestions(): AdminQuizQuestionDTO[] {
  return QUIZ_QUESTIONS.map((q) => ({
    id: q.id,
    orderNumber: q.id,
    question: q.question,
    options: q.options,
    correctOption: QUIZ_ANSWER_KEY[q.id] || "A",
    isActive: true,
  }));
}

function getQuizQuestionDelegate() {
  const client = prisma as unknown as {
    quizQuestion?: typeof prisma.quizQuestion;
  };
  return client?.quizQuestion;
}

let seedPromise: Promise<void> | null = null;

export async function ensureQuizQuestionsSeeded(): Promise<void> {
  const delegate = getQuizQuestionDelegate();
  if (!delegate) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await delegate.count();
      if (count > 0) return;

      await delegate.createMany({
        data: QUIZ_QUESTIONS.map((q) => ({
          orderNumber: q.id,
          question: q.question,
          options: q.options,
          correctOption: QUIZ_ANSWER_KEY[q.id] || "A",
          isActive: true,
        })),
      });
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

export async function getActivePublicQuizQuestions(): Promise<PublicQuizQuestionDTO[]> {
  const delegate = getQuizQuestionDelegate();
  if (!delegate) {
    return getFallbackAdminQuestions().map(({ id, orderNumber, question, options }) => ({
      id,
      orderNumber,
      question,
      options,
    }));
  }

  await ensureQuizQuestionsSeeded();
  const rows = await delegate.findMany({
    where: { isActive: true },
    orderBy: [{ orderNumber: "asc" }, { id: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.orderNumber,
    question: row.question,
    options: normalizeOptions(row.options),
  }));
}

export async function getAllAdminQuizQuestions(): Promise<AdminQuizQuestionDTO[]> {
  const delegate = getQuizQuestionDelegate();
  if (!delegate) {
    return getFallbackAdminQuestions();
  }

  await ensureQuizQuestionsSeeded();
  const rows = await delegate.findMany({
    orderBy: [{ orderNumber: "asc" }, { id: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.orderNumber,
    question: row.question,
    options: normalizeOptions(row.options),
    correctOption: row.correctOption as QuizOptionKey,
    isActive: row.isActive,
  }));
}

export function resolveSubmittedAnswer(
  answers: Record<string, string>,
  question: { id: number; orderNumber: number }
): string | undefined {
  return answers[String(question.id)] ?? answers[String(question.orderNumber)];
}
