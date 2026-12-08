"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Home,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";

const MENU = [
  { href: "/pasien/dashboard", label: "Beranda", icon: Home, mobile: true },
  { href: "/pasien/visits", label: "Kunjungan Kontrol", icon: CalendarDays, mobile: true },
  { href: "/pasien/education", label: "Edukasi", icon: BookOpen, mobile: true },
  { href: "/pasien/quiz", label: "Kuis Pemahaman", icon: ClipboardCheck, mobile: false },
  { href: "/pasien/notifications", label: "Notifikasi", icon: Bell, mobile: true },
  { href: "/pasien/profile", label: "Profil", icon: UserRound, mobile: true },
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
    <div className="min-h-screen flex bg-gradient-to-br from-sky-50/80 via-slate-50 to-blue-50/40 pb-24 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-blue-100/90 shrink-0">
        <div className="px-5 py-5 flex flex-col gap-2 border-b border-blue-50">
          <Link href="/pasien/dashboard" className="inline-block">
            <Image
              src="/logo-smilecare.png"
              alt="SmileCare"
              width={170}
              height={50}
              className="h-11 w-auto"
              priority
            />
          </Link>
          <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-600 text-[11px] text-white font-semibold tracking-wide">
            <ShieldCheck className="w-3 h-3 text-sky-200" />
            Portal Pasien PSA
          </span>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          <p className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Menu Pasien
          </p>
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                    : "text-slate-600 hover:bg-blue-50/80 hover:text-blue-700"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-sky-100" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-blue-50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Mobile + Desktop Top-Right Patient Profile) */}
        <header className="bg-white/90 backdrop-blur-md border-b border-blue-100/80 px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link href="/pasien/dashboard" className="shrink-0">
              <Image
                src="/logo-smilecare.png"
                alt="SmileCare"
                width={136}
                height={40}
                className="h-8 sm:h-9 w-auto"
              />
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Pendamping Edukasi &amp; Jadwal Perawatan Saluran Akar (PSA)</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <Link
              href="/pasien/profile"
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-2xl bg-sky-50 hover:bg-sky-100/80 border border-sky-200/70 transition max-w-[144px] sm:max-w-xs min-w-0"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <UserRound className="w-4 h-4" />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-[10px] sm:text-[11px] text-sky-700 font-semibold leading-tight hidden sm:block">
                  Pasien SmileCare
                </p>
                <p className="text-xs sm:text-sm font-bold text-blue-950 truncate leading-tight">
                  {patientName}
                </p>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="lg:hidden min-h-[40px] text-xs font-bold text-rose-600 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 transition shrink-0"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto min-w-0">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-blue-100 flex items-stretch px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-40">
        {MENU.filter((item) => item.mobile).map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold transition ${
                active ? "text-blue-600 bg-blue-50/70" : "text-slate-400"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate max-w-full">{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
