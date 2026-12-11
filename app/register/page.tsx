"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const ADMIN_EMAILS = ["adezacharias56@gmail.com"];

export default function RegisterPage() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanNama = nama.trim();
    const isAdmin = ADMIN_EMAILS.includes(cleanEmail);
    const assignedRole = isAdmin ? "admin" : "staff";

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanNama,
          role: assignedRole,
        },
      },
    });

    if (error) {
      setLoading(false);
      setErrorMsg(error.message || "Gagal mendaftarkan akun.");
      return;
    }

    if (data.user) {
      await supabase.from("profiles").upsert(
        [
          {
            id: data.user.id,
            nama_lengkap: cleanNama,
            email: cleanEmail,
            role: assignedRole,
            status_akun: "aktif",
            terdaftar_pada: new Date().toISOString(),
          },
        ],
        { onConflict: "id" }
      );
    }

    // Jika belum ada session otomatis, coba signIn langsung
    if (!data.session) {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError) {
        setLoading(false);
        setErrorMsg(
          signInError.message ||
            "Akun terbuat, namun 'Confirm email' di Supabase masih aktif. Matikan 'Confirm email' di Supabase agar bisa langsung masuk ke Dashboard."
        );
        return;
      }
    }

    router.replace(isAdmin ? "/pengguna" : "/dashboard");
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
              Daftarkan akun baru untuk Ade Zacharias Kopi dan langsung masuk ke
              Dashboard operasional.
            </p>
          </div>

          <div className="login-hero-foot">
            <span>POINT OF SALE • REGISTRASI AKUN</span>
            <span className="gold-text">SIGNATURE EDITION</span>
          </div>
        </div>

        <div className="login-form-card">
          <div className="aurum-kicker" style={{ marginBottom: 6 }}>
            PENDAFTARAN PENGGUNA
          </div>
          <h2 style={{ fontSize: "1.65rem", marginBottom: 6 }}>Daftar Akun</h2>
          <p className="muted" style={{ fontSize: "0.88rem", marginBottom: 22 }}>
            Setelah mendaftar, Anda akan langsung diarahkan ke Dashboard.
          </p>

          {errorMsg && <div className="login-error">{errorMsg}</div>}

          <form onSubmit={handleRegister} className="form-grid">
            <label>
              <span>Nama Lengkap</span>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Siti Rahmawati"
                required
              />
            </label>

            <label>
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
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
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              <span>Konfirmasi kata sandi</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                required
              />
            </label>

            <button
              type="submit"
              className="btn primary"
              disabled={loading}
              style={{ width: "100%", padding: "11px 18px", marginTop: 8 }}
            >
              {loading ? "Mendaftarkan & Masuk..." : "Daftar Sekarang"}
            </button>
          </form>

          <p
            className="muted"
            style={{
              fontSize: "0.86rem",
              marginTop: 18,
              textAlign: "center",
            }}
          >
            Sudah punya akun?{" "}
            <Link href="/login" className="gold-text">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}