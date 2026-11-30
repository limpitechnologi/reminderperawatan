"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  Stethoscope,
  UserPlus,
  UserRound,
} from "lucide-react";

interface DoctorItem {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  spesialisasi: string | null;
  noStr: string | null;
  klinik: string | null;
  createdAt: string;
  treatmentCount: number;
}

const inputCls =
  "w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition";

export function DoctorsManagerClient({
  doctors,
  currentDoctorId,
}: {
  doctors: DoctorItem[];
  currentDoctorId: number;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [spesialisasi, setSpesialisasi] = useState("Konservasi Gigi (Sp.KG)");
  const [noStr, setNoStr] = useState("");
  const [klinik, setKlinik] = useState("Klinik Gigi SmileCare");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (password.length < 6) {
      setMsg({ type: "err", text: "Kata sandi minimal 6 karakter." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          spesialisasi,
          noStr,
          klinik,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Gagal menambah akun dokter." });
        return;
      }

      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setNoStr("");
      setMsg({ type: "ok", text: data.message || "Akun dokter baru berhasil ditambahkan." });
      router.refresh();
    } catch {
      setMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Kelola Akun Dokter
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tambahkan akun Dokter Sp.KG baru dan lihat daftar dokter aktif di klinik.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-bold text-slate-700 shadow-sm">
          <Stethoscope className="w-4 h-4 text-blue-600" />
          {doctors.length} Akun Dokter Terdaftar
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Form Tambah Akun Dokter Baru (5 cols) */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Tambah Akun Dokter Baru</h2>
              <p className="text-xs text-slate-500">Akun langsung aktif untuk login portal dokter</p>
            </div>
          </div>

          {msg && (
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                msg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
              }`}
            >
              {msg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {msg.text}
            </div>
          )}

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nama Lengkap &amp; Gelar *
              </label>
              <div className="relative">
                <UserRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="drg. Siti Aminah, Sp.KG"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Email Login *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dokter2@smilecare.id"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nomor HP *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Kata Sandi Awal *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Toggle kata sandi"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Spesialisasi
                </label>
                <div className="relative">
                  <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={spesialisasi}
                    onChange={(e) => setSpesialisasi(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nomor STR / SIP
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={noStr}
                    onChange={(e) => setNoStr(e.target.value)}
                    placeholder="Opsional"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nama Klinik / RS
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={klinik}
                  onChange={(e) => setKlinik(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              Buat Akun Dokter
            </button>
          </div>
        </form>

        {/* Right: Daftar Akun Dokter (7 cols) */}
        <div className="xl:col-span-7 min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daftar Akun Dokter Sp.KG</h2>
              <p className="text-xs text-slate-500">
                Seluruh akun dengan akses Portal Dokter &amp; Manajemen Pasien
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {doctors.map((d) => {
              const isSelf = d.id === currentDoctorId;
              return (
                <div
                  key={d.id}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/60 transition"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                      <Stethoscope className="w-5 h-5 text-sky-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm truncate">{d.name}</p>
                        <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold">
                            Akun Anda
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {d.email || "-"} • {d.phone}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {d.spesialisasi || "Dokter Sp.KG"}
                        {d.klinik ? ` • ${d.klinik}` : ""}
                        {d.noStr ? ` • STR: ${d.noStr}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto flex sm:block items-center justify-between gap-2 sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <span className="inline-flex px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold whitespace-nowrap">
                      {d.treatmentCount} Kasus PSA
                    </span>
                    <p className="text-[11px] text-slate-400 sm:mt-1">
                      Dibuat {new Date(d.createdAt).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
