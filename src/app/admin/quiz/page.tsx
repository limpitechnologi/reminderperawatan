import { prisma } from "@/lib/prisma";
import { getAllAdminQuizQuestions } from "@/lib/quiz-store";
import { AdminQuizClient } from "@/components/admin/AdminQuizClient";

export default async function AdminQuizPage() {
  const [questions, completedTreatments] = await Promise.all([
    getAllAdminQuizQuestions(),
    prisma.treatment.findMany({
      where: { status: "COMPLETED" },
      include: {
        patient: {
          select: {
            id: true,
            noRekamMedis: true,
            user: { select: { name: true, phone: true } },
          },
        },
        quizSubmission: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const rows = completedTreatments.map((t) => ({
    treatmentId: t.id,
    patientId: t.patient.id,
    patientName: t.patient.user.name,
    patientPhone: t.patient.user.phone,
    noRekamMedis: t.patient.noRekamMedis,
    diagnosisPulpa: t.diagnosisPulpa,
    nomorGigi: t.nomorGigi,
    submission: t.quizSubmission
      ? {
          id: t.quizSubmission.id,
          score: t.quizSubmission.score,
          totalQuestions: t.quizSubmission.totalQuestions,
          submittedAt: t.quizSubmission.submittedAt.toISOString(),
          answers: t.quizSubmission.answers as Record<string, string>,
        }
      : null,
  }));

  return <AdminQuizClient initialQuestions={questions} rows={rows} />;
}
