# Panduan Deployment ke Hostinger (Subdomain)

## 🔍 Masalah Umum & Solusi

### Masalah: Form Login Tidak Berfungsi

Form login tidak berfungsi di Hostinger biasanya disebabkan oleh:

1. **DATABASE_URL path salah** - Menggunakan absolute path yang tidak ada di server Hostinger
2. **Build tidak lengkap** - File production belum dibuat dengan benar
3. **API routes tidak berjalan** - Next.js API routes membutuhkan server Node.js
4. **Database belum ada** - File database SQLite belum dibuat di server

---

## 🚀 Langkah-langkah Deployment ke Hostinger

### Metode 1: Menggunakan Node.js App di Hostinger (Recommended)

#### Prasyarat:
- Hosting dengan akses SSH
- Node.js terinstal (minimal Node.js 18+)
- Bun atau npm terinstal

#### Langkah 1: Persiapan Lokal

1. **Build aplikasi untuk production:**

```bash
# Di komputer lokal Anda
bun install
bun run build
```

2. **Pastikan database sudah di-generate:**

```bash
bun run db:generate
```

3. **Siapkan file untuk upload:**

Setelah build selesai, upload file-file berikut ke Hostinger:

```
project-root/
├── .next/
├── .next/standalone/
├── node_modules/.prisma/ (folder ini penting!)
├── prisma/
│   └── schema.prisma
├── public/
├── package.json
├── package-lock.json (atau bun.lock)
└── .env (dengan konfigurasi production)
```

#### Langkah 2: Upload ke Hostinger

1. Buka File Manager di Hostinger
2. Masuk ke folder subdomain Anda (misal: `public_html/porprov`)
3. Upload semua file dari langkah 1

**ATAU gunakan SSH:**

```bash
# Di komputer lokal Anda
scp -r .next/standalone/* user@hostname.com:/home/username/public_html/porprov/
scp -r public user@hostname.com:/home/username/public_html/porprov/
scp -r prisma user@hostname.com:/home/username/public_html/porprov/
scp package.json bun.lock user@hostname.com:/home/username/public_html/porprov/
```

#### Langkah 3: Konfigurasi di Hostinger

1. **Buat file .env di Hostinger:**

Buat file `.env` di folder project dengan isi:

```env
DATABASE_URL=file:./db/custom.db

# Google Drive (opsional)
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=""
GOOGLE_PROJECT_ID=

# Node environment
NODE_ENV=production
```

2. **Install dependencies dan generate Prisma Client:**

SSH ke server Hostinger:

```bash
ssh user@hostname.com

# Masuk ke folder project
cd /home/username/public_html/porprov

# Install dependencies (jika menggunakan npm)
npm install --production

# Generate Prisma Client
npx prisma generate

# Push database schema (buat database jika belum ada)
npx prisma db push
```

3. **Buat folder db:**

```bash
mkdir -p db
```

4. **Atur permissions:**

```bash
# Pastikan folder db bisa ditulis
chmod -R 755 db
chmod 644 db/custom.db 2>/dev/null || true
```

#### Langkah 4: Jalankan Aplikasi

**Metode A: Menggunakan Node.js App di Hostinger**

1. Buka hPanel → Hosting → Manage
2. Pilih "Setup Node.js App"
3. Klik "Create Application"
4. Isi konfigurasi:
   - **Node version**: 18.x atau 20.x
   - **Application mode**: Production
   - **Application root**: `/home/username/public_html/porprov`
   - **Application URL**: `porprov.domainanda.com`
   - **Application startup file**: `server.js`
   - **Environment variables**:
     - `NODE_ENV=production`
     - `DATABASE_URL=file:./db/custom.db`
5. Klik "Create"
6. Tunggu beberapa saat, aplikasi akan berjalan

**Metode B: Menggunakan PM2 (jika ada akses SSH)**

```bash
# Install PM2 globally
npm install -g pm2

# Jalankan aplikasi
pm2 start server.js --name porprov-app

# Simpan PM2 config
pm2 save

# Setup PM2 untuk auto-start
pm2 startup
# Ikuti instruksi yang muncul
```

#### Langkah 5: Inisialisasi Data (Opsional)

Untuk memasukkan data default (cabor):

1. Buka aplikasi di browser: `https://porprov.domainanda.com`
2. Login sebagai admin:
   - Email: `admin`
   - Password: `12345`
3. Masuk ke Dashboard Admin
4. Klik tombol "Inisialisasi Data" jika ada

---

### Metode 2: Export Build dan Upload Manual

Jika metode Node.js App tidak bekerja, coba ini:

#### Langkah 1: Build di Local

```bash
# Di komputer lokal
bun install
bun run build
```

#### Langkah 2: Export Standalone Build

```bash
# File akan ada di .next/standalone/
```

#### Langkah 3: Upload Semua File

Upload folder dan file berikut ke Hostinger:

```
public_html/porprov/
├── .next/
├── node_modules/
├── prisma/
├── public/
├── server.js (dari .next/standalone/)
├── package.json
├── bun.lock
└── .env
```

#### Langkah 4: Setup di Hostinger

SSH ke server:

```bash
cd /home/username/public_html/porprov

# Install dependencies
npm install --production

# Generate Prisma Client
npx prisma generate

# Create database folder and push schema
mkdir -p db
npx prisma db push

# Jalankan
NODE_ENV=production node server.js
```

---

## 🔧 Troubleshooting

### Masalah 1: Form Login Tidak Berfungsi (500 Error)

**Solusi:**

1. Cek error log di Hostinger:
   - hPanel → Logs → Error Log
   - Atau cek file `server.log` jika ada

2. Pastikan database sudah ada:

```bash
ls -la db/
# Harus ada file custom.db
```

3. Jika belum ada, buat database:

```bash
npx prisma db push
```

4. Cek apakah Prisma Client sudah di-generate:

```bash
npx prisma generate
```

5. Pastikan DATABASE_URL di .env benar:

```env
DATABASE_URL=file:./db/custom.db
```

**JANGAN gunakan absolute path seperti:**
```env
# SALAH
DATABASE_URL=file:/home/z/my-project/db/custom.db
```

### Masalah 2: API Routes Return 404

**Solusi:**

1. Pastikan menggunakan `server.js` dari `.next/standalone/`, bukan folder `.next` langsung

2. Pastikan `next.config.ts` memiliki:
   ```ts
   output: "standalone"
   ```

3. Rebuild aplikasi:
   ```bash
   bun run build
   ```

### Masalah 3: File Static Tidak Muncul

**Solusi:**

Pastikan folder `public/` sudah diupload ke server.

### Masalah 4: Error "Module not found"

**Solusi:**

```bash
# Install dependencies
npm install --production

# Atau jika menggunakan bun
bun install --production
```

### Masalah 5: Port Conflict

**Solusi:**

Hostinger akan menentukan port secara otomatis. Jangan hardcode port di aplikasi.

---

## ✅ Checklist Deployment

Sebelum deploy, pastikan:

- [ ] DATABASE_URL menggunakan relative path (`file:./db/custom.db`)
- [ ] Aplikasi sudah di-build dengan `bun run build`
- [ ] File `.env` dibuat di server dengan konfigurasi production
- [ ] Prisma Client sudah di-generate di server (`npx prisma generate`)
- [ ] Database sudah di-push (`npx prisma db push`)
- [ ] Folder `public/` diupload
- [ ] Node.js App di Hostinger sudah dikonfigurasi dengan benar
- [ ] Application startup file adalah `server.js`
- [ ] Environment variables di-set di Hostinger

---

## 📝 Tips Tambahan

### 1. Cek Logs di Hostinger

Selalu cek logs untuk debug:
- Error log: `public_html/error_log`
- Custom log: Bisa set di Node.js App configuration

### 2. Monitoring

Gunakan PM2 untuk monitoring jika ada akses SSH:

```bash
pm2 list           # Lihat semua process
pm2 logs porprov-app  # Lihat logs
pm2 monit          # Monitoring real-time
```

### 3. Update Aplikasi

Saat ingin update:

```bash
# 1. Upload file baru
# 2. SSH ke server
# 3. cd ke folder project
# 4. npm install --production
# 5. npx prisma generate
# 6. npx prisma db push (jika ada perubahan schema)
# 7. Restart aplikasi
pm2 restart porprov-app
# Atau restart dari hPanel Node.js App
```

### 4. Backup Database

Backup database secara berkala:

```bash
cp db/custom.db db/custom.db.backup-$(date +%Y%m%d)
```

---

## 🎯 Solusi Cepat untuk Masalah Login

Jika login tidak berfungsi sekarang juga:

1. **SSH ke Hostinger**
2. **Jalankan perintah berikut:**

```bash
cd /home/username/public_html/porprov

# Cek apakah database ada
ls -la db/

# Jika tidak ada atau error, recreate database
npx prisma db push --force-reset

# Generate ulang Prisma Client
npx prisma generate

# Restart aplikasi
# Dari hPanel: Node.js App → Restart
# Atau dengan PM2:
pm2 restart porprov-app
```

3. **Cek logs** untuk melihat error:

```bash
tail -f server.log
# Atau cek error log dari hPanel
```

4. **Test login** lagi

---

## 🆘 Masih Ada Masalah?

Jika masih mengalami masalah:

1. Cek error log di Hostinger
2. Pastikan semua dependencies terinstall
3. Pastikan database sudah dibuat
4. Pastikan environment variables sudah di-set dengan benar
5. Coba restart aplikasi

Untuk bantuan lebih lanjut, sertakan:
- Screenshot error log
- Konfigurasi .env (tanpa password/key sensitif)
- Versi Node.js yang digunakan
- Package.json version
