"use client";
import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const ADMIN_EMAILS = ["adezacharias56@gmail.com"];

const USER_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transaksi", label: "Transaksi POS" },
  { href: "/menu", label: "Manajemen Menu" },
  { href: "/pelanggan", label: "Pelanggan" },
  { href: "/laporan", label: "Laporan" },
];

const ADMIN_NAV_ITEMS = [
  { href: "/pengguna", label: "Akun Terdaftar" },
];

export default function Shell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      const { data } = await supabase.auth.getUser();
      if (!active) return;

      const user = data.user;
      if (!user) {
        router.replace("/login");
        return;
      }

      const cleanEmail = (user.email ?? "").toLowerCase();

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      const adminStatus =
        ADMIN_EMAILS.includes(cleanEmail) || profile?.role === "admin";

      if (adminStatus && pathname !== "/pengguna") {
        router.replace("/pengguna");
        return;
      }

      if (!adminStatus && pathname === "/pengguna") {
        router.replace("/dashboard");
        return;
      }

      setEmail(user.email ?? "");
      setIsAdmin(adminStatus);
      setChecking(false);
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [pathname, router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="aurum-loading">
        <div className="aurum-spinner" />
        <p className="muted">Menyiapkan ruang kerja Ade Zacharias Kopi...</p>
      </div>
    );
  }

  const navItems = isAdmin ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS;

  return (
    <div className="aurum-page">
      <header className="aurum-header">
        <div className="aurum-header-inner">
          <div className="aurum-brand-group">
            <div className="aurum-crest">AZ</div>
            <div>
              <div className="aurum-kicker">
                {isAdmin
                  ? "ADE ZACHARIAS KOPI • PORTAL ADMIN"
                  : "ADE ZACHARIAS KOPI • POINT OF SALE"}
              </div>
              <h1 className="aurum-page-title">{title}</h1>
            </div>
          </div>

          <div className="aurum-user-box">
            {email && <span className="aurum-user-email">{email}</span>}
            {isAdmin && <span className="aurum-user-email gold-text">ADMIN</span>}
            <button type="button" className="btn ghost" onClick={handleLogout}>
              Keluar
            </button>
          </div>
        </div>

        <nav className="aurum-nav" aria-label="Navigasi Utama">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`aurum-nav-link ${active ? "is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="aurum-main">{children}</main>
    </div>
  );
}