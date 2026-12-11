"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { supabase } from "@/lib/supabaseClient";
import { Customer, Product, rupiah } from "@/lib/utils";

type CartItem = {
  product: Product;
  qty: number;
};

export default function TransaksiPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState<string>("");
  const [tipePesanan, setTipePesanan] = useState<string>("dine-in");
  const [metodeBayar, setMetodeBayar] = useState<string>("tunai");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadData() {
    const [{ data: prodData }, { data: custData }] = await Promise.all([
      supabase.from("products").select("*").order("nama", { ascending: true }),
      supabase.from("customers").select("*").order("nama", { ascending: true }),
    ]);
    setProducts((prodData as Product[]) ?? []);
    setCustomers((custData as Customer[]) ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  function addToCart(product: Product) {
    setMsg(null);
    if (!product.tersedia || product.stok <= 0) {
      setMsg(`${product.nama} sedang habis atau tidak tersedia.`);
      return;
    }

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        const currentQty = prev[idx].qty;
        if (currentQty >= product.stok) {
          setMsg(`Stok ${product.nama} hanya tersisa ${product.stok}.`);
          return prev;
        }
        const next = [...prev];
        next[idx] = { ...next[idx], qty: currentQty + 1 };
        return next;
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function updateQty(productId: number, delta: number) {
    setMsg(null);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > item.product.stok) {
            setMsg(`Stok ${item.product.nama} hanya tersisa ${item.product.stok}.`);
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  }

  const total = cart.reduce((acc, item) => acc + item.product.harga * item.qty, 0);

  async function handleCheckout() {
    if (cart.length === 0) {
      setMsg("Keranjang masih kosong.");
      return;
    }

    setSubmitting(true);
    setMsg(null);

    const { data: trx, error: trxErr } = await supabase
      .from("transactions")
      .insert([
        {
          customer_id: customerId ? Number(customerId) : null,
          tanggal: new Date().toISOString(),
          tipe_pesanan: tipePesanan,
          metode_bayar: metodeBayar,
          total,
          status: "selesai",
        },
      ])
      .select("id")
      .single();

    if (trxErr || !trx) {
      setMsg(trxErr?.message ?? "Gagal menyimpan transaksi.");
      setSubmitting(false);
      return;
    }

    const detailRows = cart.map((item) => ({
      transaction_id: trx.id,
      product_id: item.product.id,
      jumlah: item.qty,
      harga_satuan: item.product.harga,
      subtotal: item.product.harga * item.qty,
    }));

    const { error: itemErr } = await supabase.from("transaction_items").insert(detailRows);
    if (itemErr) {
      setMsg(itemErr.message);
      setSubmitting(false);
      return;
    }

    for (const item of cart) {
      const sisaStok = Math.max(0, item.product.stok - item.qty);
      await supabase
        .from("products")
        .update({ stok: sisaStok, tersedia: sisaStok > 0 ? item.product.tersedia : false })
        .eq("id", item.product.id);
    }

    setCart([]);
    setCustomerId("");
    setMsg(`Transaksi #${trx.id} berhasil diproses (${rupiah(total)}).`);
    setSubmitting(false);
    await loadData();
  }

  return (
    <Shell title="Kasir / Transaksi POS">
      {msg && (
        <div className="card" style={{ marginBottom: 16 }}>
          <p>{msg}</p>
        </div>
      )}

      <section className="two-col">
        <div className="card">
          <h3 style={{ fontSize: "1.35rem", marginBottom: 12 }}>Daftar Menu</h3>
          <table>
            <thead>
              <tr>
                <th>Menu</th>
                <th>Harga</th>
                <th>Stok</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="strong">{p.nama}</td>
                  <td className="gold-text">{rupiah(p.harga)}</td>
                  <td>{p.stok}</td>
                  <td>
                    <button
                      type="button"
                      className="btn primary"
                      disabled={!p.tersedia || p.stok <= 0}
                      onClick={() => addToCart(p)}
                    >
                      + Keranjang
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ fontSize: "1.35rem", marginBottom: 12 }}>Keranjang Pesanan</h3>

          {cart.length === 0 ? (
            <p className="muted" style={{ marginBottom: 16 }}>
              Belum ada item dipilih.
            </p>
          ) : (
            <table style={{ marginBottom: 16 }}>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((c) => (
                  <tr key={c.product.id}>
                    <td className="strong">{c.product.nama}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost"
                          onClick={() => updateQty(c.product.id, -1)}
                        >
                          -
                        </button>
                        <span>{c.qty}</span>
                        <button
                          type="button"
                          className="btn ghost"
                          onClick={() => updateQty(c.product.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="gold-text">{rupiah(c.product.harga * c.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="form-grid">
            <label>
              <span>Pelanggan (Opsional)</span>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Pelanggan Umum</option>
                {customers.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nama}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Tipe Pesanan</span>
              <select value={tipePesanan} onChange={(e) => setTipePesanan(e.target.value)}>
                <option value="dine-in">Dine-in</option>
                <option value="take-away">Take-away</option>
              </select>
            </label>

            <label>
              <span>Metode Pembayaran</span>
              <select value={metodeBayar} onChange={(e) => setMetodeBayar(e.target.value)}>
                <option value="tunai">Tunai</option>
                <option value="QRIS">QRIS</option>
                <option value="transfer">Transfer</option>
              </select>
            </label>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 16,
              paddingTop: 12,
              borderTop: "1px solid var(--border)",
            }}
          >
            <span className="strong">Total Bayar</span>
            <span className="gold-text" style={{ fontSize: "1.3rem", fontWeight: 700 }}>
              {rupiah(total)}
            </span>
          </div>

          <button
            type="button"
            className="btn primary"
            style={{ width: "100%", marginTop: 14 }}
            disabled={submitting || cart.length === 0}
            onClick={handleCheckout}
          >
            {submitting ? "Memproses..." : "Proses Pembayaran"}
          </button>
        </div>
      </section>
    </Shell>
  );
}