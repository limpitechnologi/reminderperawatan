"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Home,
  LogOut,
  Sparkles,
  UserRound,
} from "lucide-react";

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
    <div className="min-h-screen flex bg-gradient-to-br from-sky-50 via-blue-50/40 to-white pb-20 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-blue-100 shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-blue-50">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="font-extrabold text-lg text-blue-950 leading-none">SmileCare</p>
            <p className="text-[11px] text-sky-600 font-semibold mt-1">
              Sehat Gigi, Hidup Lebih Baik
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-50 space-y-3">
          <div className="px-4 py-3 rounded-2xl bg-sky-50 border border-sky-100">
            <p className="text-[11px] text-sky-700 font-semibold">Pasien SmileCare</p>
            <p className="text-sm font-bold text-blue-950 truncate">{patientName}</p>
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
        {/* Mobile Top Bar */}
        <header className="lg:hidden bg-white/90 backdrop-blur border-b border-blue-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-blue-950">SmileCare</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold text-rose-600 px-3 py-1.5 rounded-xl bg-rose-50"
          >
            Keluar
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-blue-100 flex justify-around py-2 z-40">
        {MENU.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-semibold ${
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
