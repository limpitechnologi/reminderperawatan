import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getAllAdminQuizQuestions } from "@/lib/quiz-store";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.patientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const treatment = await prisma.treatment.findFirst({
    where: { patientId: session.patientId },
    orderBy: { createdAt: "desc" },
    include: {
      visits: { select: { statusKehadiran: true } },
      quizSubmission: true,
    },
  });

  if (!treatment) {
    return NextResponse.json({
      treatmentId: null,
      isCompleted: false,
      submission: null,
    });
  }

  const allAttended =
    treatment.visits.length > 0 &&
    treatment.visits.every(
      (v) =>
        v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
        v.statusKehadiran === "HADIR_RESCHEDULE"
    );

  const isCompleted = treatment.status === "COMPLETED" || allAttended;

  return NextResponse.json({
    treatmentId: treatment.id,
    isCompleted,
    submission: treatment.quizSubmission
      ? {
          id: treatment.quizSubmission.id,
          score: treatment.quizSubmission.score,
          totalQuestions: treatment.quizSubmission.totalQuestions,
          submittedAt: treatment.quizSubmission.submittedAt,
          answers: treatment.quizSubmission.answers,
        }
      : null,
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.patientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const rawAnswers = (body?.answers ?? {}) as Record<string, unknown>;

    const treatment = await prisma.treatment.findFirst({
      where: { patientId: session.patientId },
      orderBy: { createdAt: "desc" },
      include: {
        visits: { select: { statusKehadiran: true } },
        quizSubmission: true,
      },
    });

    if (!treatment) {
      return NextResponse.json(
        { error: "Rencana perawatan pasien tidak ditemukan." },
        { status: 404 }
      );
    }

    const allAttended =
      treatment.visits.length > 0 &&
      treatment.visits.every(
        (v) =>
          v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
          v.statusKehadiran === "HADIR_RESCHEDULE"
      );

    if (treatment.status !== "COMPLETED" && !allAttended) {
      return NextResponse.json(
        { error: "Kuis hanya dapat diisi setelah seluruh kunjungan kontrol selesai." },
        { status: 403 }
      );
    }

    if (treatment.quizSubmission) {
      return NextResponse.json(
        { error: "Anda sudah mengisi kuis pemahaman untuk rangkaian perawatan ini." },
        { status: 409 }
      );
    }

    const allQuestions = await getAllAdminQuizQuestions();
    const activeQuestions = allQuestions.filter((q) => q.isActive);

    if (activeQuestions.length === 0) {
      return NextResponse.json(
        { error: "Belum ada soal kuis aktif yang tersedia saat ini." },
        { status: 400 }
      );
    }

    const normalizedAnswers: Record<string, string> = {};
    let score = 0;

    for (let idx = 0; idx < activeQuestions.length; idx++) {
      const q = activeQuestions[idx];
      const val = rawAnswers[String(q.id)] ?? rawAnswers[String(q.orderNumber)];
      const validKeys = q.options.map((o) => o.key as string);
      if (typeof val !== "string" || !validKeys.includes(val)) {
        return NextResponse.json(
          { error: `Mohon pilih jawaban untuk pertanyaan nomor ${idx + 1}.` },
          { status: 400 }
        );
      }
      normalizedAnswers[String(q.id)] = val;
      if (val === q.correctOption) {
        score += 1;
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      const submission = await tx.quizSubmission.create({
        data: {
          treatmentId: treatment.id,
          patientId: session.patientId!,
          answers: normalizedAnswers,
          score,
          totalQuestions: activeQuestions.length,
        },
      });

      await tx.activityLog.create({
        data: {
          patientId: session.patientId!,
          jenisAktivitas: "SUBMIT_QUIZ",
          referenceId: submission.id,
        },
      });

      return submission;
    });

    return NextResponse.json(
      {
        ok: true,
        submission: {
          id: created.id,
          score: created.score,
          totalQuestions: created.totalQuestions,
          submittedAt: created.submittedAt.toISOString(),
          answers: created.answers,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submit quiz error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan jawaban kuis. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
