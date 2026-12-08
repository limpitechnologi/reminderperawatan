import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getAllAdminQuizQuestions, type QuizOptionItem } from "@/lib/quiz-store";
import type { QuizOptionKey } from "@/lib/quiz";

const ALLOWED_KEYS: QuizOptionKey[] = ["A", "B", "C", "D"];

function sanitizeOptions(raw: unknown): QuizOptionItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: QuizOptionItem[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const key = String((item as { key?: unknown }).key || "").trim().toUpperCase() as QuizOptionKey;
    const label = String((item as { label?: unknown }).label || "").trim();
    if (!ALLOWED_KEYS.includes(key) || !label || seen.has(key)) continue;
    seen.add(key);
    cleaned.push({ key, label });
  }

  return cleaned;
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [questions, submissions] = await Promise.all([
    getAllAdminQuizQuestions(),
    prisma.quizSubmission.findMany({
      include: {
        patient: {
          select: {
            id: true,
            noRekamMedis: true,
            user: { select: { name: true, phone: true } },
          },
        },
        treatment: {
          select: {
            id: true,
            diagnosisPulpa: true,
            nomorGigi: true,
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    }),
  ]);

  return NextResponse.json({ questions, submissions });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const questionText = String(body?.question || "").trim();
    const orderNumber = Number(body?.orderNumber) || 1;
    const options = sanitizeOptions(body?.options);
    const correctOption = String(body?.correctOption || "")
      .trim()
      .toUpperCase() as QuizOptionKey;
    const isActive = body?.isActive !== false;

    if (!questionText) {
      return NextResponse.json({ error: "Teks pertanyaan wajib diisi." }, { status: 400 });
    }
    if (options.length < 2) {
      return NextResponse.json(
        { error: "Minimal harus ada 2 pilihan jawaban yang terisi." },
        { status: 400 }
      );
    }
    if (!options.some((o) => o.key === correctOption)) {
      return NextResponse.json(
        { error: "Kunci jawaban harus sesuai dengan salah satu opsi yang tersedia." },
        { status: 400 }
      );
    }

    const created = await prisma.quizQuestion.create({
      data: {
        orderNumber: Math.max(1, Math.min(999, orderNumber)),
        question: questionText,
        options: options.map((o) => ({ key: o.key, label: o.label })),
        correctOption,
        isActive,
      },
    });

    return NextResponse.json({ ok: true, question: created }, { status: 201 });
  } catch (error) {
    console.error("Create quiz question error:", error);
    return NextResponse.json({ error: "Gagal menambahkan soal kuis." }, { status: 500 });
  }
}
