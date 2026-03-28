# Perbaikan Upload Berkas Data Atlet & Pembayaran

## Masalah yang Ditemukan

### 1. Masalah Utama: Database Connection Error
**Lokasi:** `/src/app/api/atlet/[id]/files/route.ts`

**Masalah:** 
- Route ini membuat instance `PrismaClient()` baru setiap request
- Ini menyebabkan error "Unable to open the database file" saat mengambil daftar file atlet
- Akibatnya, berkas yang berhasil diupload tidak muncul di kolom "Dokumen yang Diupload"

**Perbaikan:**
```typescript
// SEBELUM ( Salah )
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: ['query'],
})

const files = await prisma.atletFile.findMany({ ... })

// SESUDAH ( Benar )
import { db } from '@/lib/db'

const files = await db.atletFile.findMany({ ... })
```

### 2. Masalah Kedua: Typo di Form Pembayaran
**Lokasi:** `/src/components/public/DataPembayaranSection.tsx` (line 258)

**Masalah:**
- Ada typo: `formData.bukiPath` seharusnya `formData.buktiPath`
- Akibatnya, preview file bukti pembayaran tidak muncul setelah upload

**Perbaikan:**
```typescript
// SEBELUM ( Salah )
{selectedFile && formData.bukiPath ? (

// SESUDAH ( Benar )
{selectedFile && formData.buktiPath ? (
```

## Fungsionalitas yang Sekarang Berfungsi

### 1. Halaman Publik - Data Atlet
✅ Upload berkas atlet berfungsi dengan baik
✅ Setelah upload, berkas langsung muncul di kolom "Dokumen yang Diupload"
✅ Setiap tipe dokumen (Foto, KTP, KK, Akta, Surat Mutasi) dikelompokkan dengan jelas
✅ Bisa melihat dan menghapus berkas yang sudah diupload
✅ Badge menunjukkan jumlah file yang diupload (X/5)

### 2. Halaman Admin - Data Atlet
✅ Admin bisa melihat semua berkas yang diupload oleh publik
✅ Tombol "Lihat" membuka dialog dengan daftar lengkap berkas
✅ Setiap berkas menampilkan: nama, tipe, ukuran, dan tanggal upload
✅ Admin bisa mendownload dan menghapus berkas
✅ Status verifikasi atlet juga ditampilkan

### 3. Halaman Publik - Data Pembayaran
✅ Upload bukti pembayaran berfungsi dengan baik
✅ Preview file muncul setelah upload berhasil
✅ Bisa melihat bukti yang sudah diupload di tabel
✅ Tombol "Lihat" (Eye icon) untuk membuka bukti pembayaran

### 4. Halaman Admin - Data Pembayaran
✅ Admin bisa melihat semua bukti pembayaran dari semua kabupaten
✅ Tombol "Lihat" (Eye icon) untuk membuka bukti pembayaran
✅ Status verifikasi pembayaran ditampilkan
✅ Statistik ringkasan (total pembayaran, terverifikasi, pending, file bukti)
✅ Bisa memverifikasi atau membatalkan verifikasi pembayaran

## Detail Fungsionalitas

### Data Atlet (Publik)
- **Upload Dokumen Baru:**
  - Pilih tipe dokumen (Foto Atlet, KTP, Kartu Keluarga, Akta Kelahiran, Surat Mutasi)
  - Pilih file dari komputer
  - Validasi ukuran file (maksimal 10MB)
  - Validasi tipe file sesuai dengan tipe dokumen
  - Preview file sebelum upload
  - Notifikasi sukses/gagal

- **Dokumen yang Diupload:**
  - Dikelompokkan berdasarkan tipe dokumen
  - Menampilkan jumlah file per tipe
  - Setiap file menampilkan nama dan ukuran
  - Tombol download untuk melihat file
  - Tombol hapus untuk menghapus file

### Data Atlet (Admin)
- **Lihat Berkas:**
  - Dialog menampilkan semua berkas atlet
  - Informasi lengkap per berkas:
    - Nama file
    - Tipe dokumen (dengan badge)
    - Ukuran file
    - Tanggal upload
  - Tombol download untuk melihat berkas
  - Tombol hapus untuk menghapus berkas

### Data Pembayaran (Publik)
- **Upload Bukti:**
  - Validasi tipe file (PDF atau gambar)
  - Validasi ukuran file (maksimal 10MB)
  - Preview file setelah upload berhasil
  - Tampilan dengan icon sesuai tipe file

- **Lihat Bukti:**
  - Tabel menampilkan semua pembayaran
  - Tombol "Lihat" (Eye icon) untuk membuka bukti
  - Badge status upload

### Data Pembayaran (Admin)
- **Lihat Bukti:**
  - Tabel rekap semua pembayaran dari semua kabupaten
  - Tombol "Lihat" (Eye icon) untuk membuka bukti
  - Statistik ringkasan di header
  - Tombol verifikasi/batalkan verifikasi

## Catatan Penting

1. **Database Connection:** Menggunakan shared `db` instance dari `@/lib/db` untuk menghindari masalah koneksi database

2. **Validasi File:** Semua upload memiliki validasi:
   - Ukuran file (maksimal 10MB)
   - Tipe file (sesuai dengan kebutuhan)
   - Notifikasi error yang jelas

3. **User Experience:**
   - Loading state saat upload
   - Notifikasi sukses/gagal yang informatif
   - Preview file sebelum dan sesudah upload
   - Icon yang sesuai dengan tipe file

4. **Security:**
   - File disimpan di server (local storage atau Google Drive)
   - Validasi tipe file untuk mencegah upload file berbahaya
   - Path file disimpan di database dengan aman

## Testing

Untuk menguji perbaikan ini:

1. **Data Atlet (Publik):**
   - Login sebagai user kabupaten
   - Buka menu Data Atlet
   - Klik tombol Upload (ikon folder) pada atlet
   - Upload beberapa file
   - Verifikasi file muncul di "Dokumen yang Diupload"

2. **Data Atlet (Admin):**
   - Login sebagai admin
   - Buka menu Data Atlet
   - Klik tombol "Lihat" pada atlet
   - Verifikasi semua file atlet muncul

3. **Data Pembayaran (Publik):**
   - Login sebagai user kabupaten
   - Buka menu Data Pembayaran
   - Klik "Input Pembayaran"
   - Upload bukti pembayaran
   - Verifikasi preview file muncul

4. **Data Pembayaran (Admin):**
   - Login sebagai admin
   - Buka menu Data Pembayaran
   - Verifikasi bisa melihat semua bukti pembayaran

