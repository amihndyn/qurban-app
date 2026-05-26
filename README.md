# Qurban App - Aplikasi Pengelolaan Masjid Syariah Terpadu 🕋

Aplikasi web modern berbasis digital syariah yang didesain secara khusus untuk panitia kurban masjid demi kemudahan pendaftaran Shohibul (Mudhohi), pelacakan antrean penerima (Mustahiq), sensor berat timbangan hewan, cetak ID Card panitia, serta transparansi buku laporan kas keuangan otomatis.

---

## 🚀 Fitur Unggulan

1. **Dashboard Modern Masjid**
   - Panel visualisasi data kurban secara real-time.
   - Grafik sebaran iuran dan data sejarah perkembangan kurban antar tahun (Hijriah) menggunakan **Recharts**.
   - Log aktivitas audit otomatis yang merekam seluruh perubahan data untuk keamanan dewan syariah.

2. **Manajemen Mudhohi (Shohibul)**
   - Pendaftaran para pekurban lengkap dengan penentuan porsi share bagian sapi.
   - Ekspor/Impor file Excel instan menggunakan library **xlsx**.
   - Cetak Kwitansi Tanda Terima & Sertifikat Pekurban Resmi berformat PDF secara langsung menggunakan **jsPDF**.
   - Penjanaan Kartu QR unik sebagai bukti kepemilikan.

3. **Manajemen Mustahiq (Antrean Penerima)**
   - Pembagian jadwal pengambilan daging otomatis berdasarkan sistem Sesi (Kuota dibatasi maks 50 per-sesi untuk menghindari penumpukan).
   - Cetak Kupon Kuota Fisik (ukuran Thermal Receipt standard) dengan QR code verifikasi.
   - Fitur **QR Code Scanner** terintegrasi menggunakan kamera perangkat untuk validasi kupon dan pencoretan daftar penyerahan daging secara instan di lapangan.

4. **Manajemen Jalur Timbangan Sapi (Cows Tracker)**
   - Pemantauan kondisi antrean hewan kurban: `Waiting (Antre)` ➡️ `Slaughtered (Disembelih)` ➡️ `Skinned (Pilah)` ➡️ `Distributed (Distribusi)` ➡️ `Finished`.
   - Tombol klik-cepat integrasi pendorong status fase kurban.
   - Sistem trigger pesan kabar berita notifikasi WhatsApp kepada Shohibul secara otomatis.

5. **Manajemen Kepanitiaan (Panitia)**
   - Roster daftar panitia masjid berdasarkan divisi tugas (Grup Jagal/Pemotongan, Distribusi, Humas).
   - Fitur pencetakan kartu tanda pengenal (**ID Card Badge A6**) gantung fisik otomatis berbekal format template elegan dari PDF.

6. **LPJ (Laporan Pertanggungjawaban Keuangan)**
   - Rekalkulasi arus dana kurban terpusat.
   - Penelusuran sisa saldo bersih kas bendahara.
   - Ekspor Laporan Keuangan lengkap berformat Microsoft Excel (Spreadsheet) dan PDF Laporan Resmi berisikan tanda tangan persetujuan DKM.

7. **Konfigurasi Fleksibel (Settings Module)**
   - Fleksibilitas pergeseran Anggaran Tahun Hijriah aktif.
   - Kustomisasi nominal batas bawah iuran share kurban.

---

## 🛠️ Tech Stack & Modul Tambahan

- **Frontend Core**: React 19, TypeScript, Vite, Tailwind CSS v4.
- **Data Visualizer**: Recharts.
- **Format Eksportir**: `jsPDF` (Dokumen PDF / Kwitansi) & `xlsx` (Microsoft Excel Spreadsheet).
- **QR Engine**: `qrcode` (Penyusunan kode matriks grafis di browser).
- **State Management & UI Feedbacks**: Context-Driven State & Custom Animation Toast Notifications.
- **Backend Storage Options**:
  - **Full-sync local persistence (LocalStorage)**: Untuk demonstrasi instan bebas hambatan tanpa perlu setup awal (Offline-first client engine).
  - **Supabase Cloud Engine**: Terhubung penuh menggunakan RLS Policies database relasional.

---

## ⚙️ Variabel Lingkungan & Supabase Integration

Agar data terhubung dengan server database cloud Supabase Anda, buatlah berkas `.env` (atau setel variabel env pada dashboard hosting) menggunakan konfigurasi berikut:

```env
# Supabase API endpoints
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

> **Catatan**: Jika berkas di atas tidak dibuat atau Supabase tidak dikonfigurasi, sistem kurban otomatis akan mengaktifkan modul **Local Storage Fallback Engine**. Seluruh proses pendaftaran, timbangan, kupon, laporan kas, dan cetak PDF akan tetap berjalan 100% fungsional menggunakan memori server browser lokal Anda!

---

## 💾 Inisialisasi Database (Supabase SQL Setup)

Untuk memprogram database Supabase Anda, salin isi query berisikan relasi tabel, RLS (Row Level Security), dan inisiasi data pemicu yang berada di berkas:
📄 `/supabase-schema.sql`

Tempelkan isi berkas tersebut ke dalam modul **SQL Editor** pada dashboard Supabase Cloud proyek Anda lalu klik tombol **Run**.

---

## ☁️ Panduan Deploy ke Vercel

Daftarkan proyek Anda ke platform Vercel hanya dalam 4 langkah mudah:

### Langkah 1: Hubungkan Repositori
Masuk ke akun [Vercel](https://vercel.com/), buat proyek baru, lalu hubungkan repositori tempat kode ini disimpan (GitHub/GitLab).

### Langkah 2: Setel Build Settings
Vercel secara otomatis akan mendeteksi framework **Vite**. Pastikan konfigurasi Build & Development settings Anda bernilai standard seperti di bawah ini:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### Langkah 3: Tambahkan Variabel Lingkungan (Opsional)
Di menu konfigurasi "Environment Variables" pada halaman setup Vercel, daftarkan data kredensial Supabase Anda jika ada:
1. `VITE_SUPABASE_URL` ➡️ `https://[id-proyek-anda].supabase.co`
2. `VITE_SUPABASE_ANON_KEY` ➡️ `[token-anon-key-anda]`

### Langkah 4: Publikasikan
Klik tombol **Deploy**. Aplikasi kurban siap dijalankan secara publik dan dapat diakses dari mana saja oleh panitia masjid!

---

*Selamat Bekerja! Semoga Amaliah Qurban para Jamaah & Shohibul dilimpahkan kemudahan dan keberkahan.* 🐂🐏✨
