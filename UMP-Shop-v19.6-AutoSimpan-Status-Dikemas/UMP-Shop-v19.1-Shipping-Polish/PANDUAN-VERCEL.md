# Memasang di Vercel (wajib pakai database)

Vercel tidak bisa menyimpan data ke file SQLite. Pakai Postgres gratis (Neon):

1. Unggah folder ini (yang berisi `app.py`) ke GitHub. Buat repository **Private**.
   Jika folder ini berada di dalam subfolder repository, atur Settings > Build and Deployment > Root Directory ke folder tersebut.
2. Di dashboard project Vercel, buka **Storage**, buat database **Neon (Postgres)**, lalu hubungkan ke project.
3. Pastikan di **Settings > Environment Variables** ada `DATABASE_URL` (atau `POSTGRES_URL`).
4. **Deployments > Redeploy**.

Saat pertama dibuka, database otomatis diisi dari `ump_shop.db`.
Cek: buka `https://nama-project.vercel.app/api/state`, hasilnya harus `"ok": true`.

Di komputer sendiri tetap jalan seperti biasa dengan SQLite (`JALANKAN-UMP-SHOP.bat`).

# Upload CSV (Admin > Produk & Stok)

Kolom: `nama;kategori;harga;stok;deskripsi;gambar`. Pemisah `;` atau `,` sama-sama bisa.
Dari Excel: Simpan Sebagai > CSV UTF-8. Nama produk yang sama akan diperbarui (stok diganti, bukan ditambah).
Kolom `gambar` diisi link foto, boleh dikosongkan.
