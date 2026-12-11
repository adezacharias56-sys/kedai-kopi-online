create table customers (
  id bigint generated always as identity primary key,
  nama text not null, telepon text, alamat text
);
create table products (
  id bigint generated always as identity primary key,
  nama text not null, kategori text not null,
  harga numeric not null, stok int not null default 0,
  tersedia boolean not null default true, gambar text
);
create table transactions (
  id bigint generated always as identity primary key,
  customer_id bigint references customers(id),
  tanggal timestamptz default now(),
  tipe_pesanan text default 'dine-in', metode_bayar text default 'tunai',
  total numeric not null default 0, status text default 'selesai'
);
create table transaction_items (
  id bigint generated always as identity primary key,
  transaction_id bigint references transactions(id) on delete cascade,
  product_id bigint references products(id),
  jumlah int not null, subtotal numeric not null
);

-- Keamanan: hanya pengguna yang sudah login yang boleh membaca/menulis
do $$ declare t text; begin
  foreach t in array array['customers','products','transactions','transaction_items'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "auth_all_%s" on %I for all to authenticated using (true) with check (true)', t, t);
  end loop;
end $$;

insert into products (nama, kategori, harga, stok) values
('Espresso','Kopi',15000,50),('Americano','Kopi',18000,50),('Cafe Latte','Kopi',22000,50),
('Cappuccino','Kopi',22000,50),('Kopi Susu Gula Aren','Kopi',20000,60),('Matcha Latte','Non-Kopi',24000,40),
('Coklat Panas','Non-Kopi',20000,40),('Teh Tarik','Non-Kopi',16000,40),('Nasi Goreng','Makanan',25000,30),
('Mie Goreng','Makanan',23000,30),('Roti Bakar Coklat','Snack',15000,30),('Kentang Goreng','Snack',17000,30);
insert into customers (nama, telepon, alamat) values
('Budi Santoso','081234567890','Kupang'),('Maria Lestari','082345678901','Kupang'),('Yohanes Bria','083456789012','Kupang');