"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, CheckCircle2, Loader2 } from "lucide-react";

export function VisitRescheduleForm({ visitId }: { visitId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setSuccess(false);
    try {
      const res = await fetch("/api/pasien/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitId, newDate, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Gagal mengajukan perubahan jadwal.");
        return;
      }
      setSuccess(true);
      setOpen(false);
      router.refresh();
    } catch {
      setMsg("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pt-2 border-t border-slate-100 space-y-3">
      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Permintaan reschedule berhasil dikirim! Jadwal Anda sudah diperbarui.
        </div>
      )}

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-white text-xs sm:text-sm font-bold text-center hover:bg-amber-600 shadow-sm shadow-amber-500/20 transition"
        >
          <CalendarClock className="w-4 h-4 shrink-0" />
          Ajukan Perubahan Jadwal (Reschedule)
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Ajukan Jadwal Pengganti</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Pilih tanggal dan jam pengganti apabila Anda berhalangan hadir.
            </p>
          </div>

          {msg && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {msg}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tanggal &amp; Jam Pengganti *
            </label>
            <input
              type="datetime-local"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full min-w-0 max-w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none text-sm transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Alasan Perubahan Jadwal
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Ada keperluan keluarga / pekerjaan mendadak..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none text-sm transition"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-60 transition"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Kirim Permintaan
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
