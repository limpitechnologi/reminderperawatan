"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, QrCode } from "lucide-react";

export default function QrLandingPage() {
  const params = useParams<{ qrToken: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Memvalidasi QR Code pasien...");

  useEffect(() => {
    async function validateQr() {
      try {
        const res = await fetch(`/api/qr/${params.qrToken}`, { method: "POST" });
        const data = await res.json();
        if (!res.ok) {
          setStatus("error");
          setMessage(data.error || "QR Code tidak valid.");
          return;
        }
        setStatus("success");
        setMessage(`Selamat datang, ${data.patientName}! Mengalihkan ke dashboard...`);
        setTimeout(() => {
          router.push(data.redirectTo || "/pasien/dashboard");
          router.refresh();
        }, 900);
      } catch {
        setStatus("error");
        setMessage("Terjadi kesalahan saat memvalidasi QR Code.");
      }
    }
    if (params.qrToken) {
      validateQr();
    }
  }, [params.qrToken, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-blue-100 p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          {status === "loading" && <Loader2 className="w-8 h-8 animate-spin" />}
          {status === "success" && <CheckCircle2 className="w-8 h-8 text-emerald-600" />}
          {status === "error" && <AlertCircle className="w-8 h-8 text-rose-600" />}
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <QrCode className="w-3.5 h-3.5 shrink-0" />
            SmileCare QR Access
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            {status === "loading"
              ? "Memverifikasi Akses"
              : status === "success"
                ? "Akses Terverifikasi"
                : "Akses Ditolak"}
          </h1>
          <p className="text-sm text-slate-600 break-words">{message}</p>
        </div>

        {status === "error" && (
          <Link
            href="/login?role=patient"
            className="inline-block w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition"
          >
            Login Manual
          </Link>
        )}
      </div>
    </div>
  );
}
