# 🚀 Quick Deploy ke Hostinger

## Masalah: Login Tidak Berfungsi

**Penyebab paling umum:** DATABASE_URL menggunakan absolute path `/home/z/my-project/db/custom.db` yang TIDAK ada di Hostinger!

## ✅ Solusi Cepat (3 Langkah)

### 1. Perbaiki .env

Pastikan `.env` berisi:

```env
DATABASE_URL=file:./db/custom.db
```

**JANGAN gunakan:**
```env
# ❌ SALAH
DATABASE_URL=file:/home/z/my-project/db/custom.db
```

### 2. Build Aplikasi

```bash
bun run build
```

### 3. Upload & Setup di Hostinger

#### A. Upload File-File Ini ke Hostinger:

```
project/
├── .next/              (folder dari build)
├── .next/standalone/   (folder dari build)
├── public/             (folder)
├── prisma/             (folder)
├── package.json
├── bun.lock
└── .env                (dengan DATABASE_URL yang benar)
```

#### B. SSH ke Hostinger & Jalankan:

```bash
cd /home/username/public_html/porprov

# Install dependencies
npm install --production

# Generate Prisma Client
npx prisma generate

# Buat database
mkdir -p db
npx prisma db push

# Jika menggunakan Node.js App di hPanel:
# 1. Buka hPanel → Hosting → Setup Node.js App
# 2. Application startup file: server.js
# 3. Environment variables: NODE_ENV=production, DATABASE_URL=file:./db/custom.db
# 4. Restart aplikasi
```

#### C. Atau Jika Menggunakan PM2:

```bash
# Install PM2
npm install -g pm2

# Jalankan aplikasi
pm2 start server.js --name porprov-app

# Auto-start
pm2 save
pm2 startup
```

## 🧪 Test

Buka browser ke: `https://subdomain.domainanda.com`

Login dengan:
- Email: `admin`
- Password: `12345`

## ❌ Masih Tidak Berfungsi?

### Cek 1: Error Log

```bash
# SSH ke Hostinger
tail -f /home/username/public_html/porprov/server.log

# Atau cek dari hPanel → Logs
```

### Cek 2: Database

```bash
cd /home/username/public_html/porprov
ls -la db/
# Pastikan ada file custom.db

# Jika tidak ada:
npx prisma db push
```

### Cek 3: Restart Aplikasi

```bash
# Dengan PM2
pm2 restart porprov-app

# Atau dari hPanel → Node.js App → Restart
```

---

## 📋 Checklist Sebelum Deploy

- [ ] DATABASE_URL = `file:./db/custom.db` (relative path)
- [ ] Sudah `bun run build`
- [ ] Upload `.next/`, `public/`, `prisma/`, `package.json`, `.env`
- [ ] Di Hostinger: `npm install --production`
- [ ] Di Hostinger: `npx prisma generate`
- [ ] Di Hostinger: `npx prisma db push`
- [ ] Di Hostinger: Jalankan `server.js`

---

## 🆘 Masih Ada Masalah?

1. Cek error log di Hostinger
2. Pastikan DATABASE_URL benar
3. Pastikan Prisma Client di-generate
4. Pastikan database sudah dibuat
5. Restart aplikasi

Lihat `HOSTINGER_DEPLOYMENT.md` untuk panduan lengkap!
