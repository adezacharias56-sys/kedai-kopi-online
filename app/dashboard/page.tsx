"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabaseClient";
import { rupiah, tgl, Trx } from "@/lib/utils";

type TopMenuRow = {
  nama: string;
  terjual: number;
};

export default function DashboardPage() {
  const [penjualanHariIni, setPenjualanHariIni] = useState(0);
  const [totalTransaksi, setTotalTransaksi] = useState(0);
  const [jumlahMenu, setJumlahMenu] = useState(0);
  const [jumlahPelanggan, setJumlahPelanggan] = useState(0);
  const [recentTrx, setRecentTrx] = useState<Trx[]>([]);
  const [topMenus, setTopMenus] = useState<TopMenuRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      { data: allTrx },
      { count: menuCount },
      { count: custCount },
      { data: itemsData },
    ] = await Promise.all([
      supabase
        .from("transactions")
        .select("id, tanggal, tipe_pesanan, metode_bayar, total, status, customers(nama)")
        .order("tanggal", { ascending: false }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("customers").select("*", { count: "exact", head: true }),
      supabase.from("transaction_items").select("jumlah, products(nama)"),
    ]);

    const trxList = (allTrx as unknown as Trx[]) ?? [];
    setTotalTransaksi(trxList.length);
    setRecentTrx(trxList.slice(0, 5));

    const todaySum = trxList
      .filter((t) => new Date(t.tanggal) >= startOfToday)
      .reduce((acc, row) => acc + Number(row.total || 0), 0);
    setPenjualanHariIni(todaySum);

    setJumlahMenu(menuCount ?? 0);
    setJumlahPelanggan(custCount ?? 0);

    const map = new Map<string, number>();
    for (const row of (itemsData as unknown as { jumlah: number; products: { nama: string } | null }[]) ?? []) {
      const namaMenu = row.products?.nama ?? "Menu";
      map.set(namaMenu, (map.get(namaMenu) ?? 0) + Number(row.jumlah || 0));
    }

    const sortedTop = Array.from(map.entries())
      .map(([nama, terjual]) => ({ nama, terjual }))
      .sort((a, b) => b.terjual - a.terjual)
      .slice(0, 5);

    setTopMenus(sortedTop);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <Shell title="Dashboard">
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Penjualan Hari Ini</div>
          <div className="kpi-value">{rupiah(penjualanHariIni)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Transaksi</div>
          <div className="kpi-value">{totalTransaksi}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Jumlah Menu</div>
          <div className="kpi-value">{jumlahMenu}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Data Pelanggan</div>
          <div className="kpi-value">{jumlahPelanggan}</div>
        </div>
      </section>

      <section className="two-col">
        <div className="card">
          <h3 style={{ fontSize: "1.25rem", marginBottom: 14 }}>Transaksi Terbaru</h3>
          {loading ? (
            <p className="muted">Memuat transaksi...</p>
          ) : recentTrx.length === 0 ? (
            <p className="muted">Belum ada transaksi.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Pelanggan</th>
                  <th>Waktu</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentTrx.map((t) => (
                  <tr key={t.id}>
                    <td className="strong">{t.customers?.nama ?? "Umum"}</td>
                    <td className="muted">{tgl(t.tanggal)}</td>
                    <td className="gold-text">{rupiah(t.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: "1.25rem", marginBottom: 14 }}>Menu Terlaris</h3>
          {loading ? (
            <p className="muted">Memuat menu terlaris...</p>
          ) : topMenus.length === 0 ? (
            <p className="muted">Belum ada data penjualan menu.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Menu</th>
                  <th>Terjual</th>
                </tr>
              </thead>
              <tbody>
                {topMenus.map((m) => (
                  <tr key={m.nama}>
                    <td className="strong">{m.nama}</td>
                    <td className="gold-text">{m.terjual} porsi</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </Shell>
  );
}