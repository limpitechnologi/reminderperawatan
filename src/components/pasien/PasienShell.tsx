"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Home,
  LogOut,
  UserRound,
} from "lucide-react";
import { ToothMascot } from "@/components/SmileCareMascot";

const MENU = [
  { href: "/pasien/dashboard", label: "Beranda", icon: Home },
  { href: "/pasien/visits", label: "Kunjungan Kontrol", icon: CalendarDays },
  { href: "/pasien/education", label: "Edukasi", icon: BookOpen },
  { href: "/pasien/notifications", label: "Notifikasi", icon: Bell },
  { href: "/pasien/profile", label: "Profil", icon: UserRound },
];

export function PasienShell({
  patientName,
  children,
}: {
  patientName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login?role=patient");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-[#F4F8FD] pb-20 lg:pb-0">
      {/* Desktop Sidebar matching SmileCare reference */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-sky-100 shrink-0 shadow-xs">
        <div className="p-5 flex items-center gap-2.5 border-b border-sky-50">
          <ToothMascot className="w-11 h-11 shrink-0" />
          <div>
            <p className="font-extrabold text-lg text-blue-950 leading-none">SmileCare</p>
            <p className="text-[11px] text-sky-600 font-semibold mt-1">
              Sehat Gigi, Hidup Lebih Baik
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                  active
                    ? "bg-sky-50 text-blue-700 border border-sky-200/70 shadow-2xs"
                    : "text-slate-600 hover:bg-sky-50/60 hover:text-blue-700"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 space-y-3">
          {/* Cute Mascot Speech Bubble matching UI1 */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-sky-50 to-blue-50/70 border border-sky-100 text-center space-y-1.5">
            <ToothMascot className="w-16 h-16 mx-auto" />
            <p className="text-[11px] font-bold text-sky-700 leading-snug">
              Langkah kecil untuk senyum lebih baik ♥
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex items-center justify-end px-8 py-3.5 bg-white/70 backdrop-blur-xs border-b border-sky-100/80">
          <Link
            href="/pasien/profile"
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-sky-100 shadow-2xs hover:bg-sky-50 transition"
          >
            <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
              {patientName.charAt(0).toUpperCase()}
            </span>
            <span className="text-xs font-bold text-blue-950">{patientName}</span>
          </Link>
        </header>

        {/* Mobile Top Bar */}
        <header className="lg:hidden bg-white/95 backdrop-blur border-b border-sky-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <ToothMascot className="w-8 h-8" />
            <div>
              <span className="font-extrabold text-blue-950 text-sm block leading-none">
                SmileCare
              </span>
              <span className="text-[10px] text-sky-600 font-semibold">
                Sehat Gigi, Hidup Lebih Baik
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs font-bold text-rose-600 px-3 py-1.5 rounded-xl bg-rose-50"
          >
            Keluar
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-sky-100 flex justify-around py-2 z-40 shadow-lg">
        {MENU.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold ${
                active ? "text-blue-600" : "text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
