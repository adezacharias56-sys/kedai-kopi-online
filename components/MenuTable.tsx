"use client";
import { Product, rupiah } from "@/lib/utils";

type MenuTableProps = {
  items: Product[];
  onEdit: (item: Product) => void;
  onDelete: (id: number) => Promise<void>;
  onToggle: (item: Product) => Promise<void>;
};

export default function MenuTable({ items, onEdit, onDelete, onToggle }: MenuTableProps) {
  if (items.length === 0) {
    return <p className="muted">Tidak ada menu yang cocok dengan filter.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Menu</th>
          <th>Kategori</th>
          <th>Harga</th>
          <th>Stok</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td className="strong">{item.nama}</td>
            <td className="muted">{item.kategori}</td>
            <td className="gold-text">{rupiah(item.harga)}</td>
            <td>{item.stok}</td>
            <td>
              <button
                type="button"
                className="btn ghost"
                onClick={() => onToggle(item)}
              >
                {item.tersedia ? "Tersedia" : "Habis"}
              </button>
            </td>
            <td style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="btn ghost"
                onClick={() => onEdit(item)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => onDelete(item.id)}
              >
                Hapus
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}