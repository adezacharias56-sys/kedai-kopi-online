"use client";
import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase, Customer } from "@/lib/supabaseClient";

export default function Pelanggan() {
  const [list, setList] = useState<Customer[]>([]);
  const [f, setF] = useState({ nama: "", telepon: "", alamat: "" });

  const load = useCallback(async () => {
    const { data } = await supabase.from("customers").select("*").order("nama");
    setList((data ?? []) as Customer[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function tambah(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("customers").insert(f);
    setF({ nama: "", telepon: "", alamat: "" });
    load();
  }
  async function hapus(id: number) {
    if (!confirm("Hapus pelanggan ini?")) return;
    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (error) alert("Gagal menghapus: pelanggan memiliki transaksi.");
    load();
  }

  return (
    <Navbar title="Pelanggan">
      <form className="card form inline" onSubmit={tambah}>
        <input required placeholder="Nama" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
        <input placeholder="Telepon" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} />
        <input placeholder="Alamat" value={f.alamat} onChange={(e) => setF({ ...f, alamat: e.target.value })} />
        <button className="btn gold-btn">+ Tambah</button>
      </form>
      <div className="card tablewrap">
        <table>
          <thead><tr><th>Nama</th><th>Telepon</th><th>Alamat</th><th></th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td className="serif big">{c.nama}</td><td>{c.telepon}</td><td>{c.alamat}</td>
                <td><button className="btn danger" onClick={() => hapus(c.id)}>Hapus</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={4} className="empty">Belum ada pelanggan.</td></tr>}
          </tbody>
        </table>
      </div>
    </Navbar>
  );
}