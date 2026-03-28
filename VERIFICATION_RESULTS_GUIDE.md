# Panduan Menu "Hasil Verifikasi" - PorProv V Maluku Utara 2026

## 📋 Overview

Menu "Hasil Verifikasi" di halaman admin adalah fitur komprehensif untuk:
- Melihat rekapitulasi semua data yang telah diverifikasi
- Mendeteksi duplikat atlet (diskualifikasi otomatis)
- Memantau partisipasi cabor (min. 4 kabupaten untuk dipertandingkan)
- Mengirim email notifikasi ke kabupaten/kota
- Download rekapitulasi dalam format PDF, CSV, atau Excel

---

## 🎯 Fitur Utama

### 1. **Rekapan Data Atlet**
Menampilkan tabel atlet dengan agregasi:
- **Per Kabupaten:** Jumlah atlet per kabupaten
- **Per Cabor:** Jumlah atlet per cabang olahraga
- **Per Nomor/Kelas:** Jumlah atlet per nomor/kelas
- **Total:** Jumlah total atlet per kategori

**🔴 Deteksi Duplikat:**
- Sistem otomatis mendeteksi atlet dengan:
  - Nama lengkap SAMA
  - Tempat lahir SAMA
  - Tanggal lahir SAMA
- Atlet duplikat akan ditandai dengan **warna merah** (background merah, teks merah, font bold)
- Atlet duplikat **DISKUALIFIKASI** dari kompetisi

### 2. **Rekapan Data Cabor**
Menampilkan tabel partisipasi cabor:
- **Cabor:** Nama cabang olahraga
- **Nomor/Kelas:** Nomor atau kelas pertandingan
- **Jumlah Kabupaten:** Banyak kabupaten yang mendaftar
- **Status:** Dipertandingkan / Tidak Dipertandingkan

**🔴 Aturan Partisipasi:**
- **Min 4 kabupaten/kota** untuk dapat dipertandingkan
- Jika **< 4 kabupaten**, ditandai **MERAH** dengan status "Tidak Dipertandingkan"
- Jika **≥ 4 kabupaten**, ditandai **HIJAU** dengan status "Dipertandingkan"

### 3. **Rekapan Data Official**
Menampilkan tabel official:
- **Kabupaten:** Nama kabupaten/kota
- **Jumlah Official:** Total official per kabupaten
- **Detail:** Breakdown per status (pimpinan, staf, manager, pelatih, dll)
- **Total Keseluruhan:** Sum dari semua official

### 4. **Rekapan Data Pembayaran**
Menampilkan tabel pembayaran:
- **Kabupaten:** Nama kabupaten/kota
- **Nama Bendahara:** Nama bendahara kontingen
- **Bukti Pembayaran:** Gambar/file bukti (klik untuk preview)
- **Tanggal:** Tanggal pembayaran diinput
- **Status:** Terverifikasi / Pending

### 5. **Download Rekapitulasi**
Tombol download di bagian kanan atas:
- **📄 Download PDF:** Format PDF profesional dengan tabel dan header
- **📊 Download CSV:** Format CSV dengan UTF-8 encoding (Excel compatible)
- **📈 Download Excel:** Format CSV yang dapat dibuka di Excel

### 6. **Kirim Email Notifikasi**
Tombol "Kirim Email" di tab Pembayaran:
- Kirim email ke setiap kabupaten/kota yang datanya telah diverifikasi
- Mengirim ke email yang digunakan saat registrasi
- **Format Email:**
  ```
  Subject: Verifikasi Data PorProv V Maluku Utara 2026 - [Kabupaten]

  Selamat datang [Kabupaten]...

  Data Anda telah diverifikasi.

  Jenis Data yang Diverifikasi:
  ✅ Data Atlet
  ✅ Data Cabor
  ✅ Data Official
  ✅ Data Pembayaran

  Salam Olahraga 🏆
  ```

---

## 🚀 Cara Menggunakan

### Langkah 1: Setup Konfigurasi Email

#### Opsi A: Menggunakan Gmail (Rekomendasi)

1. **Buka Akun Google** yang akan digunakan untuk mengirim email
2. **Aktifkan 2-Factor Authentication (2FA)**
   - Google Account → Security → 2-Step Verification
3. **Generate App Password:**
   - Google Account → Security → 2-Step Verification → App Passwords
   - Klik "Select app" → Pilih "Other (Custom name)"
   - Masukkan nama: "PorProv 2026"
   - Klik "Generate"
   - **Copy password yang dihasilkan** (format: xxxx xxxx xxxx xxxx)

4. **Update file `.env`:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   EMAIL_FROM=PorProv Maluku Utara 2026 <your-email@gmail.com>
   ```

5. **Restart aplikasi:**
   ```bash
   # Jika menggunakan bun
   # Aplikasi akan auto-restart jika menggunakan --hot flag
   ```

#### Opsi B: Menggunakan Email Service Lain

Gunakan konfigurasi sesuai provider email Anda:

**SMTP2GO:**
```env
EMAIL_HOST=mail.smtp2go.com
EMAIL_PORT=2525
EMAIL_SECURE=false
EMAIL_USER=your-smtp2go-username
EMAIL_PASSWORD=your-smtp2go-password
EMAIL_FROM=PorProv Maluku Utara 2026 <noreply@yourdomain.com>
```

**SendGrid:**
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=SG.your_api_key
EMAIL_FROM=PorProv Maluku Utara 2026 <noreply@yourdomain.com>
```

### Langkah 2: Buka Menu Hasil Verifikasi

1. **Login sebagai admin** (username: "admin", password: "12345")
2. Buka **Dashboard Admin**
3. Klik menu **"Hasil Verifikasi"** (icon ShieldCheck 🛡️)

### Langkah 3: Melihat Rekapitulasi

**Tab Data Atlet:**
- Lihat tabel agregasi atlet
- **Atlet duplikat akan ditandai MERAH**
- Lihat jumlah atlet per kategori

**Tab Data Cabor:**
- Lihat tabel partisipasi cabor
- **Cabor dengan < 4 peserta akan ditandai MERAH** (tidak dipertandingkan)
- **Cabor dengan ≥ 4 peserta akan ditandai HIJAU** (dipertandingkan)

**Tab Data Official:**
- Lihat jumlah official per kabupaten
- Lihat breakdown per status

**Tab Data Pembayaran:**
- Lihat status pembayaran per kabupaten
- **Klik icon mata 👁️** untuk preview bukti pembayaran
- Kirim email notifikasi

### Langkah 4: Download Rekapitulasi

**Download PDF:**
1. Klik tombol **"📄 Download PDF"**
2. PDF akan otomatis terdownload dengan nama:
   `Rekap-Hasil-Verifikasi-[Timestamp].pdf`
3. PDF berisi semua 4 rekapitulasi

**Download CSV:**
1. Klik tombol **"📊 Download CSV"**
2. CSV akan terdownload dengan nama:
   `Rekap-Hasil-Verifikasi-[Timestamp].csv`
3. Buka di Excel untuk analisis

**Download Excel:**
1. Klik tombol **"📈 Download Excel"**
2. CSV akan terdownload (dapat dibuka di Excel)

### Langkah 5: Kirim Email Notifikasi

**Kirim ke Semua Kabupaten:**
1. Buka tab **"Data Pembayaran"**
2. Klik tombol **"📧 Kirim Email"** di setiap baris kabupaten
3. Sistem akan mengirim email ke:
   - Email yang digunakan saat registrasi
   - Berisi memo verifikasi dengan format yang diminta
4. Cek inbox penerima untuk memastikan email terkirim

**Email yang Dikirim:**
```
From: PorProv Maluku Utara 2026 <admin@porprov2026.malutprov.go.id>
To: [email kabupaten saat registrasi]
Subject: Verifikasi Data PorProv V Maluku Utara 2026 - [Nama Kabupaten]

Body:
[Template HTML profesional dengan branding PorProv]

---
Selamat datang [Nama Kabupaten]...

Data Anda telah diverifikasi.

Jenis Data yang Diverifikasi:
✅ Data Atlet
✅ Data Cabor
✅ Data Official
✅ Data Pembayaran

Salam Olahraga 🏆

© 2026 Panitia PorProv Maluku Utara
```

---

## 🔍 Deteksi Duplikat Atlet

### Cara Kerja:
1. Sistem mengelompokkan atlet berdasarkan:
   - Nama lengkap (case-insensitive)
   - Tempat lahir (case-insensitive)
   - Tanggal lahir
2. Jika ada **2 atau lebih atlet** dengan identitas sama:
   - Dianggap sebagai **DUPlikat**
   - Ditandai dengan **warna merah** di tabel
   - **Diskualifikasi** dari kompetisi

### Contoh:
```
No | Nama Atlet          | Tempat Lahir | Tanggal Lahir | Status
---|-------------------|-------------|--------------|--------
1  | Ahmad Budi         | Ternate      | 2000-01-15   | ✓
2  | **Ahmad Budi**     | Ternate      | 2000-01-15   | 🔴 DISKUALIFIKASI
3  | Siti Aminah        | Tidore       | 2001-05-20   | ✓
```

### Penanganan:
- Atlet duplikat **TIDAK** dapat mengikuti pertandingan
- Admin perlu menghubungi kabupaten terkait untuk koreksi
- Atlet duplikat akan tetap muncul di rekapitulasi dengan penandaan merah

---

## 📊 Aturan Partisipasi Cabor

### Aturan Umum:
- **Minimal 4 kabupaten/kota** untuk setiap nomor/kelas
- Jika kurang dari 4, nomor/kelas **TIDAK** dapat dipertandingkan
- Ini sesuai aturan PorProv Maluku Utara 2026

### Contoh:
| Cabor | Nomor/Kelas | Jumlah Kabupaten | Status |
|-------|-------------|-------------------|--------|
| Sepak Bola | Beregu Putra | 8 | 🟢 Dipertandingkan |
| Voli | Beregu Putra | 5 | 🟢 Dipertandingkan |
| Renang | 50m Putra | **3** | 🔴 **Tidak Dipertandingkan** |
| Badminton | Tunggal Putra | **2** | 🔴 **Tidak Dipertandingkan** |

### Penanganan:
- Nomor/kelas yang tidak dipertandingkan akan ditandai **MERAH**
- Admin perlu:
  1. Menghubungi kabupaten yang mendaftar
  2. Meminta tambahan peserta untuk mencapai min 4
  - Atau menggabungkan dengan nomor/kelas lain

---

## 📧 Konfigurasi Email

### Environment Variables

Update file `.env` di root project:

```env
# Database
DATABASE_URL=file:./db/custom.db

# Google Drive (opsional)
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"
GOOGLE_PROJECT_ID=your-project-id

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=PorProv Maluku Utara 2026 <your-email@gmail.com>
```

### Setup Gmail (Paling Mudah)

1. **Buka:** https://myaccount.google.com/security
2. **Aktifkan:** 2-Step Verification
3. **Buka:** App Passwords
4. **Generate:**
   - App: "Other (Custom name)"
   - Name: "PorProv 2026"
   - Copy password (format: `xxxx xxxx xxxx xxxx`)
5. **Update:** `.env` dengan password tersebut

### Email Service Alternatif

Jika tidak ingin menggunakan Gmail, gunakan:
- **SMTP2GO** (gratis, 300 email/hari): https://www.smtp2go.com/
- **SendGrid** (gratis untuk kebutuhan kecil): https://sendgrid.com/
- **Mailgun** (paket berbayar): https://www.mailgun.com/

---

## 📁 File yang Dibuat/Diupdate

### API Routes:
1. `/api/admin/verification-results/route.ts` - API untuk rekapitulasi verified data
2. `/api/admin/send-verification-email/route.ts` - API untuk kirim email notifikasi

### Komponen:
1. `/src/components/admin/VerificationResults.tsx` - Komponen utama Hasil Verifikasi

### Updated:
1. `/src/components/admin/AdminDashboard.tsx` - Menambahkan menu Hasil Verifikasi

### Config:
1. `/.env.example` - Template konfigurasi email

### Dependencies:
- `jspdf` - PDF generation
- `jspdf-autotable` - PDF tables
- `nodemailer` - Email sending

---

## 🎨 Tampilan

### Summary Cards (Bagian Atas)
Menampilkan statistik:
- 📊 Total Atlet Terverifikasi
- 📋 Total Cabor Terverifikasi
- 👥 Total Official Terverifikasi
- 💳 Total Pembayaran Terverifikasi
- 🏆 Total Kabupaten
- 🔴 Jumlah Duplikat
- ⚠️ Cabor dengan Peserta Kurang dari 4

### Tabs Navigation
- **Data Atlet** - Tabel rekap atlet
- **Data Cabor** - Tabel partisipasi cabor
- **Data Official** - Tabel rekap official
- **Data Pembayaran** - Tabel pembayaran dengan bukti

### Warna Indikator:
- 🔴 **Merah:** Masalah (duplikat / peserta kurang)
- 🟢 **Hijau:** Aman (unik / cukup peserta)
- 🟡 **Kuning:** Pending

---

## 🔒 Keamanan & Privasi

### Email Notifikasi:
- Hanya dikirim ke email resmi saat registrasi
- Isi email hanya berisi:
  - Kabupaten/kota tujuan
  - Jenis data yang diverifikasi
  - Tidak ada data pribadi sensitif

### Data Duplikat:
- Deteksi berdasarkan: nama + tempat lahir + tanggal lahir
- Hanya admin yang bisa melihat penandaan duplikat
- Publik hanya melihat data yang verified (tanpa penandaan duplikat)

---

## ✅ Checklist Sebelum Penggunaan

- [ ] Setup email di `.env`
- [ ] Test koneksi email (kirim test email)
- [ ] Verifikasi data di menu masing-masing (Atlet, Cabor, Official, Pembayaran)
- [ ] Buka menu Hasil Verifikasi untuk melihat rekapitulasi
- [ ] Cek atlet duplikat (ditandai merah)
- [ ] Cek cabor dengan peserta kurang (ditandai merah)
- [ ] Download rekapitulasi PDF
- [ ] Kirim email notifikasi ke kabupaten/kota

---

## 🐛 Troubleshooting

### Email Tidak Terkirim

**Masalah:** "Error saat mengirim email"

**Solusi:**
1. Cek konfigurasi email di `.env`
2. Pastikan EMAIL_PASSWORD adalah App Password, bukan password akun biasa
3. Untuk Gmail, pastikan 2FA aktif dan App Password sudah di-generate
4. Cek firewall memperbolehkan koneksi SMTP (port 587/465)

### PDF Tidak Terdownload

**Masalah:** Download PDF tidak berfungsi

**Solusi:**
1. Pastikan library `jspdf` dan `jspdf-autotable` terinstall:
   ```bash
   bun install jspdf jspdf-autotable
   ```
2. Restart aplikasi
3. Cek browser console untuk error

### Data Duplikat Tidak Terdeteksi

**Masalah:** Atlet dengan nama sama tidak ditandai merah

**Solusi:**
- Pastikan ketiga field sama: nama lengkap, tempat lahir, tanggal lahir
- Cek case sensitivity (sistem menggunakan case-insensitive)
- Refresh data di menu Hasil Verifikasi

### Cabor Status Salah

**Masalah:** Cabor dengan 5 peserta ditandai "Tidak Dipertandingkan"

**Solusi:**
- Cek kabupaten yang mendaftar
- Pastikan tidak ada duplikasi pendaftaran (satu kabupaten mendaftar 2x di cabor yang sama)
- Refresh data dan cek lagi

---

## 📞 Dukungan

Untuk bantuan lebih lanjut:
1. Cek dokumentasi lengkap di `GOOGLE_DRIVE_SETUP.md`
2. Cek panduan deployment di `HOSTINGER_DEPLOYMENT_GUIDE.md`
3. Lihat worklog di `worklog.md` untuk riwayat perubahan

---

**Dibuat untuk:** PorProv V Maluku Utara 2026
**Last Updated:** 2026
**Menu:** Admin Dashboard → Hasil Verifikasi
