import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "SmileCare PSA — Edukasi & Pengingat Perawatan Saluran Akar",
  description:
    "Sistem manajemen perawatan, penjadwalan kontrol, edukasi, dan pengingat pasien Perawatan Saluran Akar (PSA) oleh Dokter Sp.KG.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
