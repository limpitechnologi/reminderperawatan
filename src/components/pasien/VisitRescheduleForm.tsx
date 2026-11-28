"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Loader2 } from "lucide-react";

export function VisitRescheduleForm({ visitId }: { visitId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/pasien/reschedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId, newDate, reason }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMsg(data.error || "Gagal mengajukan perubahan jadwal.");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="pt-2">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 transition shadow-sm"
        >
          <CalendarClock className="w-4 h-4" />
          Ajukan Perubahan Jadwal (Reschedule)
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-bold text-slate-900 text-sm">Ajukan Jadwal Pengganti</h3>
          {msg && <p className="text-xs text-rose-600 font-semibold">{msg}</p>}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pilih Tanggal &amp; Jam Pengganti *
            </label>
            <input
              type="datetime-local"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alasan Perubahan Jadwal
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Ada keperluan mendadak..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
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
