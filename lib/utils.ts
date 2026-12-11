export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);

export const tgl = (s: string) =>
  new Date(s).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export const KATEGORI = ["Kopi", "Non-Kopi", "Makanan", "Snack"];

export type Product = {
  id: number;
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
  tersedia: boolean;
};

export type Customer = {
  id: number;
  nama: string;
  telepon: string | null;
  alamat: string | null;
};

export type Trx = {
  id: number;
  tanggal: string;
  tipe_pesanan: string;
  metode_bayar: string;
  total: number;
  status: string;
  customers: { nama: string } | null;
};