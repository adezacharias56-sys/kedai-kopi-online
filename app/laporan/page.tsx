"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabaseClient";
import { rupiah, tgl, Trx } from "@/lib/utils";

export default function LaporanPage() {
  const [items, setItems] = useState<Trx[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  async function loadReport() {
    setLoading(true);
    setErrMsg(null);

    let query = supabase
      .from("transactions")
      .select("id, tanggal, tipe_pesanan, metode_bayar, total, status, customers(nama)")
      .order("tanggal", { ascending: false });

    if (startDate) {
      query = query.gte("tanggal", `${startDate}T00:00:00`);
    }
    if (endDate) {
      query = query.lte("tanggal", `${endDate}T23:59:59`);
    }

    const { data, error } = await query;
    if (error) {
      setErrMsg(error.message);
      setItems([]);
    } else {
      setItems((data as unknown as Trx[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadReport();
  }, []);

  const totalOmzet = items.reduce((acc, row) => acc + Number(row.total || 0), 0);

  return (
    <Shell title="Laporan Transaksi">
      <section className="card" style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <label>
              <span>Dari Tanggal</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>

            <label>
              <span>Sampai Tanggal</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>

            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <button type="button" className="btn primary" onClick={loadReport}>
                Filter
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setTimeout(loadReport, 0);
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div>
              <div className="muted" style={{ fontSize: "0.85rem" }}>
                Total Omzet ({items.length} transaksi)
              </div>
              <div className="gold-text" style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                {rupiah(totalOmzet)}
              </div>
            </div>

            <button
              type="button"
              className="btn ghost"
              onClick={() => window.print()}
            >
              Cetak
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        {errMsg && <p className="muted" style={{ marginBottom: 12 }}>{errMsg}</p>}
        {loading ? (
          <p className="muted">Memuat laporan transaksi...</p>
        ) : items.length === 0 ? (
          <p className="muted">Tidak ada transaksi pada rentang tanggal ini.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Tanggal</th>
                <th>Pelanggan</th>
                <th>Tipe</th>
                <th>Metode</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id}>
                  <td className="muted">#{t.id}</td>
                  <td>{tgl(t.tanggal)}</td>
                  <td className="strong">{t.customers?.nama ?? "Umum"}</td>
                  <td>{t.tipe_pesanan}</td>
                  <td>{t.metode_bayar}</td>
                  <td>{t.status}</td>
                  <td className="gold-text">{rupiah(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </Shell>
  );
}