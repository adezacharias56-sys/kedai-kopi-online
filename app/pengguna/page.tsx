"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabaseClient";
import { tgl } from "@/lib/utils";

type RegisteredAccount = {
  id: string;
  nama_lengkap: string | null;
  email: string;
  role: string;
  status_akun: string;
  terdaftar_pada: string;
};

const ADMIN_EMAILS = ["adezacharias56@gmail.com"];

export default function PenggunaAdminPage() {
  const [accounts, setAccounts] = useState<RegisteredAccount[]>([]);
  const [selected, setSelected] = useState<RegisteredAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadAccounts() {
    setLoading(true);
    setMsg(null);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    const email = (user?.email ?? "").toLowerCase();
    setCurrentUserEmail(email);

    let adminAccess = ADMIN_EMAILS.includes(email);

    if (user) {
      const { data: myProfile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (myProfile?.role === "admin" || ADMIN_EMAILS.includes(email)) {
        adminAccess = true;
      }
    }

    setIsAdmin(adminAccess);

    if (!adminAccess) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, nama_lengkap, email, role, status_akun, terdaftar_pada")
      .order("terdaftar_pada", { ascending: false });

    if (error) {
      setMsg(`Gagal memuat daftar akun: ${error.message}`);
      setAccounts([]);
    } else {
      const list = (data as RegisteredAccount[]) ?? [];
      setAccounts(list);
      if (list.length > 0) {
        setSelected((prev) => list.find((item) => item.id === prev?.id) ?? list[0]);
      }
    }

    setLoading(false);
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  async function handleUpdateRole(account: RegisteredAccount, nextRole: string) {
    setMsg(null);
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole })
      .eq("id", account.id);

    if (error) {
      setMsg(`Gagal memperbarui role: ${error.message}`);
      return;
    }

    setMsg(`Role akun ${account.email} diubah menjadi ${nextRole}.`);
    await loadAccounts();
  }

  async function handleToggleStatus(account: RegisteredAccount) {
    setMsg(null);
    const nextStatus = account.status_akun === "aktif" ? "nonaktif" : "aktif";
    const { error } = await supabase
      .from("profiles")
      .update({ status_akun: nextStatus })
      .eq("id", account.id);

    if (error) {
      setMsg(`Gagal mengubah status akun: ${error.message}`);
      return;
    }

    setMsg(`Status akun ${account.email} diubah menjadi ${nextStatus}.`);
    await loadAccounts();
  }

  return (
    <Shell title="Akun Terdaftar (Admin)">
      {msg && (
        <div className="card" style={{ marginBottom: 16 }}>
          <p>{msg}</p>
        </div>
      )}

      {loading ? (
        <div className="card">
          <p className="muted">Memeriksa hak akses admin & memuat akun...</p>
        </div>
      ) : !isAdmin ? (
        <div className="card">
          <div className="aurum-kicker" style={{ marginBottom: 6 }}>
            AKSES TERBATAS
          </div>
          <h3 style={{ fontSize: "1.3rem", marginBottom: 8 }}>
            Halaman Khusus Administrator
          </h3>
          <p className="muted">
            Akun yang sedang masuk ({currentUserEmail || "tidak diketahui"}) tidak
            memiliki hak akses admin untuk melihat seluruh daftar pendaftaran akun.
            Silakan masuk menggunakan akun admin utama (
            <span className="gold-text">adezacharias56@gmail.com</span>).
          </p>
        </div>
      ) : (
        <>
          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Total Akun Terdaftar</div>
              <div className="kpi-value">{accounts.length}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Akun Admin</div>
              <div className="kpi-value">
                {accounts.filter((a) => a.role === "admin").length}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Akun Staff / Kasir</div>
              <div className="kpi-value">
                {accounts.filter((a) => a.role !== "admin").length}
              </div>
            </div>
          </section>

          <section className="two-col">
            <div className="card">
              <h3 style={{ fontSize: "1.25rem", marginBottom: 14 }}>
                Daftar Akun yang Mendaftar
              </h3>

              {accounts.length === 0 ? (
                <p className="muted">Belum ada akun yang terdaftar.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nama & Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((acc) => {
                      const isPicked = selected?.id === acc.id;
                      return (
                        <tr
                          key={acc.id}
                          onClick={() => setSelected(acc)}
                          style={{
                            cursor: "pointer",
                            background: isPicked
                              ? "rgba(212, 175, 55, 0.1)"
                              : undefined,
                          }}
                        >
                          <td>
                            <div className="strong">
                              {acc.nama_lengkap || "(Tanpa Nama)"}
                            </div>
                            <div className="muted" style={{ fontSize: "0.82rem" }}>
                              {acc.email}
                            </div>
                          </td>
                          <td>
                            <span className="gold-text">{acc.role}</span>
                          </td>
                          <td>{acc.status_akun}</td>
                          <td
                            onClick={(e) => e.stopPropagation()}
                            style={{ display: "flex", gap: 6, flexWrap: "wrap" }}
                          >
                            <button
                              type="button"
                              className="btn ghost"
                              onClick={() =>
                                handleUpdateRole(
                                  acc,
                                  acc.role === "admin" ? "staff" : "admin"
                                )
                              }
                            >
                              {acc.role === "admin" ? "Jadikan Staff" : "Jadikan Admin"}
                            </button>
                            <button
                              type="button"
                              className="btn ghost"
                              onClick={() => handleToggleStatus(acc)}
                            >
                              {acc.status_akun === "aktif" ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <div className="aurum-kicker" style={{ marginBottom: 6 }}>
                RINCIAN PENDAFTARAN
              </div>
              <h3 style={{ fontSize: "1.25rem", marginBottom: 14 }}>
                Detail Data yang Didaftarkan
              </h3>

              {!selected ? (
                <p className="muted">Klik salah satu akun di tabel untuk melihat detail.</p>
              ) : (
                <div className="form-grid" style={{ gap: 12 }}>
                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      NAMA LENGKAP
                    </div>
                    <div className="strong" style={{ fontSize: "1.02rem" }}>
                      {selected.nama_lengkap || "-"}
                    </div>
                  </div>

                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      ALAMAT EMAIL
                    </div>
                    <div className="gold-text">{selected.email}</div>
                  </div>

                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      HAK AKSES / ROLE
                    </div>
                    <div className="strong">{selected.role}</div>
                  </div>

                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      STATUS AKUN
                    </div>
                    <div className="strong">{selected.status_akun}</div>
                  </div>

                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      WAKTU PENDAFTARAN
                    </div>
                    <div>{tgl(selected.terdaftar_pada)}</div>
                  </div>

                  <div>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      ID PENGGUNA (UUID)
                    </div>
                    <div className="muted" style={{ fontSize: "0.82rem", wordBreak: "break-all" }}>
                      {selected.id}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </Shell>
  );
}