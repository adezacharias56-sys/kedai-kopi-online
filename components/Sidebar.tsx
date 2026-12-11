"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/dashboard", "◈", "Dashboard"],
  ["/menu", "☕", "Menu"],
  ["/pelanggan", "♕", "Pelanggan"],
  ["/transaksi", "❖", "Transaksi"],
  ["/laporan", "▤", "Laporan"],
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="side">
      <div className="brand"><b>AURUM</b><span>Kedai Kopi · Est. 2026</span></div>
      {links.map(([href, icon, label]) => (
        <Link key={href} href={href} className={"nav" + (path.startsWith(href) ? " on" : "")}>
          <span>{icon}</span>{label}
        </Link>
      ))}
    </aside>
  );
}