"use client";
import { useEffect, useState, FormEvent } from "react";
import { KATEGORI, Product } from "@/lib/utils";

type MenuFormProps = {
  initial: Product | null;
  onCancel: () => void;
  onSubmit: (payload: Omit<Product, "id">, id?: number) => Promise<void>;
};

export default function MenuForm({ initial, onCancel, onSubmit }: MenuFormProps) {
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState(KATEGORI[0]);
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("0");
  const [tersedia, setTersedia] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setNama(initial.nama);
      setKategori(initial.kategori);
      setHarga(String(initial.harga));
      setStok(String(initial.stok));
      setTersedia(initial.tersedia);
    } else {
      setNama("");
      setKategori(KATEGORI[0]);
      setHarga("");
      setStok("0");
      setTersedia(true);
    }
  }, [initial]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!nama.trim()) return;
    setSaving(true);
    await onSubmit(
      {
        nama: nama.trim(),
        kategori,
        harga: Number(harga) || 0,
        stok: Number(stok) || 0,
        tersedia,
      },
      initial?.id
    );
    setSaving(false);
    if (!initial) {
      setNama("");
      setHarga("");
      setStok("0");
      setTersedia(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <label>
        <span>Nama Menu</span>
        <input
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Contoh: Kopi Susu Aurum"
          required
        />
      </label>

      <label>
        <span>Kategori</span>
        <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
          {KATEGORI.map((kat) => (
            <option key={kat} value={kat}>
              {kat}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Harga (Rp)</span>
        <input
          type="number"
          min={0}
          value={harga}
          onChange={(e) => setHarga(e.target.value)}
          placeholder="22000"
          required
        />
      </label>

      <label>
        <span>Stok</span>
        <input
          type="number"
          min={0}
          value={stok}
          onChange={(e) => setStok(e.target.value)}
          required
        />
      </label>

      <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="checkbox"
          checked={tersedia}
          onChange={(e) => setTersedia(e.target.checked)}
        />
        <span>Tersedia untuk dijual</span>
      </label>

      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Menu"}
        </button>
        {initial && (
          <button type="button" className="btn ghost" onClick={onCancel}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}