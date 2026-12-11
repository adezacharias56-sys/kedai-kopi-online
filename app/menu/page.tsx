"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import MenuForm from "@/components/MenuForm";
import MenuTable from "@/components/MenuTable";
import { supabase } from "@/lib/supabaseClient";
import { KATEGORI, Product } from "@/lib/utils";

export default function MenuPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [filterKategori, setFilterKategori] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadMenus() {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setMsg(error.message);
    } else {
      setItems((data as Product[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadMenus();
  }, []);

  async function handleSave(payload: Omit<Product, "id">, id?: number) {
    setMsg(null);
    if (id) {
      const { error } = await supabase.from("products").update(payload).eq("id", id);
      if (error) {
        setMsg(error.message);
        return;
      }
      setEditing(null);
      setMsg("Menu berhasil diperbarui.");
    } else {
      const { error } = await supabase.from("products").insert([payload]);
      if (error) {
        setMsg(error.message);
        return;
      }
      setMsg("Menu baru berhasil ditambahkan.");
    }
    await loadMenus();
  }

  async function handleDelete(id: number) {
    setMsg(null);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      setMsg(error.message);
      return;
    }
    if (editing?.id === id) setEditing(null);
    setMsg("Menu berhasil dihapus.");
    await loadMenus();
  }

  async function handleToggle(item: Product) {
    setMsg(null);
    const { error } = await supabase
      .from("products")
      .update({ tersedia: !item.tersedia })
      .eq("id", item.id);
    if (error) {
      setMsg(error.message);
      return;
    }
    await loadMenus();
  }

  const filtered = items.filter((item) => {
    const matchKat = filterKategori === "Semua" || item.kategori === filterKategori;
    const matchQuery = item.nama.toLowerCase().includes(search.toLowerCase());
    return matchKat && matchQuery;
  });

  return (
    <Shell title="Manajemen Menu">
      {msg && (
        <div className="card" style={{ marginBottom: 16 }}>
          <p>{msg}</p>
        </div>
      )}

      <section className="two-col">
        <div className="card">
          <h3 style={{ fontSize: "1.35rem", marginBottom: 12 }}>
            {editing ? `Edit Menu: ${editing.nama}` : "Tambah Menu Baru"}
          </h3>
          <MenuForm
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={handleSave}
          />
        </div>

        <div className="card">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["Semua", ...KATEGORI].map((kat) => (
                <button
                  key={kat}
                  type="button"
                  className={`btn ${filterKategori === kat ? "primary" : "ghost"}`}
                  onClick={() => setFilterKategori(kat)}
                >
                  {kat}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Cari nama menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="muted">Memuat daftar menu...</p>
          ) : (
            <MenuTable
              items={filtered}
              onEdit={(item) => setEditing(item)}
              onDelete={handleDelete}
              onToggle={handleToggle}
            />
          )}
        </div>
      </section>
    </Shell>
  );
}