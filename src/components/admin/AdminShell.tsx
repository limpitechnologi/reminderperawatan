"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldPlus,
  Stethoscope,
  UserPlus,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/patients", label: "Pasien", icon: Users },
  { href: "/admin/patients/new", label: "Tambah Pasien", icon: UserPlus },
  { href: "/admin/schedule", label: "Jadwal", icon: CalendarDays },
  { href: "/admin/monitoring", label: "Monitoring", icon: ClipboardCheck },
  { href: "/admin/quiz", label: "Kuis & Evaluasi", icon: Award },
  { href: "/admin/reports", label: "Laporan", icon: BarChart3 },
  { href: "/admin/notifications", label: "Notifikasi", icon: Bell },
  { href: "/admin/doctors", label: "Akun Dokter", icon: ShieldPlus },
  { href: "/admin/profile", label: "Profil", icon: UserRound },
];

export function AdminShell({
  doctorName,
  children,
}: {
  doctorName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login?role=doctor");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex bg-slate-50/70">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-slate-200/80 text-slate-700 shrink-0 no-print">
        <div className="px-5 py-5 flex flex-col gap-2 border-b border-slate-100">
          <Link href="/admin/dashboard" className="inline-block">
            <Image
              src="/logo-smilecare.png"
              alt="SmileCare"
              width={170}
              height={50}
              className="h-11 w-auto"
              priority
            />
          </Link>
          <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-[11px] text-white font-semibold tracking-wide">
            <Stethoscope className="w-3 h-3 text-sky-400" />
            Portal Dokter Sp.KG
          </span>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          <p className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Menu Klinis
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                item.href !== "/admin/patients/new" &&
                pathname.startsWith(item.href) &&
                !pathname.startsWith("/admin/patients/new"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-sky-400" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content & Top Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 text-slate-900 px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sticky top-0 z-30 no-print">
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link href="/admin/dashboard" className="shrink-0">
              <Image src="/logo-smilecare.png" alt="SmileCare" width={136} height={40} className="h-8 sm:h-9 w-auto" />
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Sistem Pemantauan Perawatan Saluran Akar (PSA)</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/admin/profile"
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300 max-w-[148px] sm:max-w-xs min-w-0 transition"
            >
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4 text-sky-400" />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-[10px] sm:text-[11px] text-slate-500 font-semibold leading-tight hidden sm:block">
                  Dokter Sp.KG
                </p>
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate leading-tight">
                  {doctorName}
                </p>
              </div>
            </Link>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 shrink-0"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {mobileOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-16 bg-slate-900/30 backdrop-blur-[1px] z-30 no-print"
              onClick={() => setMobileOpen(false)}
            />
            <div className="lg:hidden fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto bg-white border-b border-slate-200 text-slate-700 px-4 py-3 space-y-1 no-print shadow-xl">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold ${
                      active ? "bg-slate-900 text-white" : "hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                Keluar
              </button>
            </div>
          </>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto min-w-0">{children}</main>
      </div>
    </div>
  );
}
