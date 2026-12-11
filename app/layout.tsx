import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

const head = Playfair_Display({ subsets: ["latin"], variable: "--font-head" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Aurum Kopi | Penjualan Online Berbasis Cloud",
  description: "Aplikasi penjualan kedai kopi berbasis cloud",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${head.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}