import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.patientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { jenisAktivitas, referenceId } = body as {
      jenisAktivitas: string;
      referenceId?: number;
    };

    await prisma.activityLog.create({
      data: {
        patientId: session.patientId,
        jenisAktivitas: jenisAktivitas || "VIEW_EDUCATION",
        referenceId: referenceId ?? null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
