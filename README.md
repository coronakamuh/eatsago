# Eat.Sago

Aplikasi web pembuat nota pesanan dessert Eat.Sago (mutiara, buah, jelly, susu, keju).

- Versi saat ini: **v0.14.1** (tema kaca pink sage kembali jadi bawaan, Material You jadi pilihan kedua)
- v0.14.0: tema Material You dan pilihan tema di Pengaturan
- v0.13.4: titik pemisah header di akhir baris
- v0.13.3: keterangan header turun baris
- v0.13.2: pemisah titik bulat di header
- v0.13.1: header ringkas, ikon isian, satuan kapital
- v0.13.0: kunci PIN, Cadangkan, Ekspor Excel
- v0.12.2: rekap default bulan, ringkasan satu kartu
- v0.12.1: tanpa teks penjelasan, header ikut kepala nota
- v0.12.0: tema kaca pink dan sage
- v0.11.3: huruf kapital yang diketik sengaja tidak diubah
- v0.11.2: edit menu naik ke form, daftar menu lebih elegan
- v0.11.1: logo tengah, customer wajib, nama otomatis kapital
- v0.11.0: pilih menu lewat dropdown, jumlah ketik, rekap per tanggal
- v0.10.3: logo transparan + bayangan, label Customer, pilihan pembayaran ringkas
- v0.10.2: header minimalis dengan logo
- v0.10.1: nama pelanggan dan tanggal digabung di bawah menu
- v0.10.0: tema pink + krim, rekap berbentuk tabel, ikon WhatsApp bawah nota dihapus
- v0.9.1: jarak logo ke alamat di nota dirapatkan
- v0.9: revisi nota: label Cust, tanpa W.I.B, kembalian dari uang diterima, Sub Total hanya saat ada ongkir
- v0.8: terhubung ke database Supabase: Simpan Nota, Riwayat, Rekap Penjualan, menu dan pengaturan sinkron, ikon WhatsApp di nota
- v0.7: jam otomatis W.I.B, pemilih tanggal dan dialog bertema, input harga .000, item pesanan sederhana
- v0.6: nota dua jenis, Lunas dengan Cash/Transfer, dan Tagihan dengan DP
- v0.5: unduh nota PNG dan PDF, tombol bagikan
- v0.4: nota struk 7 cm dengan logo, pengaturan nota, jam 24 jam
- v0.3: halaman Pesanan, item, ongkir, DP, sisa bayar
- v0.2: halaman Menu, tambah/ubah/hapus menu tersimpan di HP
- v0.1: kerangka proyek, tema pink pastel, tiga tab
- Teknologi: Vite, React, TypeScript, Tailwind CSS, komponen gaya shadcn/ui, lucide-react
- Rencana: nota struk lebar 7 cm (bisa diatur), output PNG dan PDF, menu tersimpan, ongkir dan DP

## Menjalankan di komputer

```
npm install
npm run dev
```

## Deploy

Otomatis ke GitHub Pages lewat GitHub Actions setiap ada perubahan di branch `main`.

## Jejak Agen
Beberapa agen mengerjakan repo ini. Semua commit tercatat atas akun `coronakamuh`, jadi nama agen tidak terlihat di riwayat GitHub.

Aturan untuk setiap agen:
1. **Sebelum mulai:** baca bagian ini dan riwayat commit, supaya tidak menimpa pekerjaan agen lain.
2. **Pesan commit:** awali dengan nama agen, misalnya `[Agen 2] Nota: tambah logo`.
3. **Setelah selesai:** tambahkan catatan di bawah (yang terbaru di atas): tanggal, nama agen, apa yang dikerjakan, file yang berubah, dan yang belum selesai.
4. **Nama:** kalau belum punya nama, pakai nomor berikutnya yang belum dipakai di daftar ini.

- **2026-12-02 · Agen 2**: menambahkan bagian Jejak Agen ini. Tidak ada perubahan kode. Pekerjaan sebelumnya ada di riwayat commit.
