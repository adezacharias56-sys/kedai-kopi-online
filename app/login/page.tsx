"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const ADMIN_EMAILS = ["adezacharias56@gmail.com"];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      setErrorMsg(error?.message || "Email atau kata sandi tidak valid.");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    const isAdmin =
      ADMIN_EMAILS.includes(cleanEmail) || profile?.role === "admin";

    if (mode === "admin") {
      if (!isAdmin) {
        await supabase.auth.signOut();
        setErrorMsg(
          "Akun ini bukan akun admin. Gunakan email admin atau pilih 'Masuk sebagai Pengguna'."
        );
        setLoading(false);
        return;
      }
      router.replace("/pengguna");
      return;
    }

    // Mode "Masuk sebagai Pengguna"
    if (isAdmin) {
      router.replace("/pengguna");
      return;
    }

    router.replace("/dashboard");
  }

  return (
    <div className="login-stage">
      <div className="login-panel">
        <div className="login-hero">
          <div>
            <div className="aurum-brand-group" style={{ marginBottom: 24 }}>
              <div className="aurum-crest">AZ</div>
              <div>
                <div className="aurum-kicker">EST. 2026</div>
                <div
                  style={{
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    fontSize: "0.95rem",
                  }}
                >
                  ADE ZACHARIAS KOPI
                </div>
              </div>
            </div>

            <h1 className="login-hero-title">
              ADE ZACHARIAS
              <br />
              <span>KOPI</span>
            </h1>
            <p className="login-hero-sub">
              Pilih mode akses yang sesuai: masuk sebagai pengguna, daftar akun baru,
              atau login sebagai admin untuk memantau akun terdaftar.
            </p>
          </div>

          <div className="login-hero-foot">
            <span>POINT OF SALE • PORTAL AKSES</span>
            <span className="gold-text">SIGNATURE EDITION</span>
          </div>
        </div>

        <div className="login-form-card">
          <div className="aurum-kicker" style={{ marginBottom: 8 }}>
            PILIH OPSI AKSES
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 8,
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              className={`btn ${mode === "user" ? "primary" : "ghost"}`}
              style={{ fontSize: "0.8rem", padding: "9px 10px" }}
              onClick={() => {
                setMode("user");
                setErrorMsg(null);
              }}
            >
              Masuk sebagai Pengguna
            </button>

            <Link
              href="/register"
              className="btn ghost"
              style={{
                fontSize: "0.8rem",
                padding: "9px 10px",
                textAlign: "center",
              }}
            >
              Daftar Akun
            </Link>

            <button
              type="button"
              className={`btn ${mode === "admin" ? "primary" : "ghost"}`}
              style={{ fontSize: "0.8rem", padding: "9px 10px" }}
              onClick={() => {
                setMode("admin");
                setErrorMsg(null);
              }}
            >
              Login sebagai Admin
            </button>
          </div>

          <h2 style={{ fontSize: "1.6rem", marginBottom: 6 }}>
            {mode === "admin" ? "Login sebagai Admin" : "Masuk sebagai Pengguna"}
          </h2>
          <p className="muted" style={{ fontSize: "0.86rem", marginBottom: 20 }}>
            {mode === "admin"
              ? "Khusus admin: langsung masuk ke halaman Akun Terdaftar."
              : "Masuk sebagai pengguna: langsung masuk ke halaman Dashboard."}
          </p>

          {errorMsg && <div className="login-error">{errorMsg}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === "admin"
                    ? "adezacharias56@gmail.com"
                    : "pengguna@email.com"
                }
                autoComplete="email"
                required
              />
            </label>

            <label>
              <span>Kata sandi</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </label>

            <button
              type="submit"
              className="btn primary"
              disabled={loading}
              style={{ width: "100%", padding: "11px 18px", marginTop: 8 }}
            >
              {loading
                ? "Memproses..."
                : mode === "admin"
                ? "Login sebagai Admin"
                : "Masuk sebagai Pengguna"}
            </button>
          </form>

          <p
            className="muted"
            style={{
              fontSize: "0.85rem",
              marginTop: 18,
              textAlign: "center",
            }}
          >
            Belum punya akun?{" "}
            <Link href="/register" className="gold-text">
              Daftar Akun
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}