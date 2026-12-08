import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { QuizOptionKey } from "@/lib/quiz";
import type { QuizOptionItem } from "@/lib/quiz-store";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const questionId = Number(id);
  if (Number.isNaN(questionId)) {
    return NextResponse.json({ error: "ID soal tidak valid." }, { status: 400 });
  }

  try {
    const existing = await prisma.quizQuestion.findUnique({ where: { id: questionId } });
    if (!existing) {
      return NextResponse.json({ error: "Soal tidak ditemukan." }, { status: 404 });
    }

    const body = await request.json();
    const questionText =
      body?.question !== undefined ? String(body.question).trim() : existing.question;
    const orderNumber =
      body?.orderNumber !== undefined
        ? Math.max(1, Math.min(999, Number(body.orderNumber) || 1))
        : existing.orderNumber;
    const options =
      body?.options !== undefined
        ? sanitizeOptions(body.options)
        : (existing.options as unknown as QuizOptionItem[]);
    const correctOption =
      body?.correctOption !== undefined
        ? (String(body.correctOption).trim().toUpperCase() as QuizOptionKey)
        : (existing.correctOption as QuizOptionKey);
    const isActive =
      body?.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;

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

    const updated = await prisma.quizQuestion.update({
      where: { id: questionId },
      data: {
        orderNumber,
        question: questionText,
        options: options.map((o) => ({ key: o.key, label: o.label })),
        correctOption,
        isActive,
      },
    });

    return NextResponse.json({ ok: true, question: updated });
  } catch (error) {
    console.error("Update quiz question error:", error);
    return NextResponse.json({ error: "Gagal memperbarui soal kuis." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const questionId = Number(id);
  if (Number.isNaN(questionId)) {
    return NextResponse.json({ error: "ID soal tidak valid." }, { status: 400 });
  }

  try {
    await prisma.quizQuestion.delete({ where: { id: questionId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete quiz question error:", error);
    return NextResponse.json({ error: "Gagal menghapus soal kuis." }, { status: 500 });
  }
}
