# Panduan Deployment ke Hostinger dengan Perbaikan Masalah Login

## 🔍 Masalah Login Tidak Berfungsi

Jika form login tidak berfungsi setelah deploy ke Hostinger, kemungkinan besar disebabkan oleh:

### 1. **Database Path Tidak Valid**
   - Masalah: DATABASE_URL menggunakan absolute path `/home/z/my-project/db/custom.db`
   - Solusi: Sudah diperbaiki menggunakan relative path `file:./db/custom.db`

### 2. **Database File Tidak Ada di Production**
   - Masalah: Database hanya ada di development, tidak di-copy ke production
   - Solusi: Jalankan script setup setelah deploy

### 3. **CORS Issues pada Subdomain**
   - Masalah: Browser memblokir request karena CORS
   - Solusi: Sudah ditambahkan CORS headers di API routes

### 4. **Permission Issues**
   - Masalah: Folder `db` tidak memiliki permission write
   - Solusi: Set permission folder `db` ke 755

## 🚀 Langkah-langkah Deployment ke Hostinger

### Metode 1: Menggunakan Node.js di cPanel (Direkomendasikan)

#### 1. Persiapan di Local Machine

```bash
# Build aplikasi untuk production
bun run build

# Pastikan .env sudah dikonfigurasi dengan benar
cat .env
```

#### 2. Upload ke Hostinger

**a. Upload semua file ke Hostinger:**
- Compress semua file kecuali `node_modules`, `.next`, dan `db`
- Upload ke folder `public_html` atau subdomain folder Anda

**b. Install dependencies di Hostinger:**
```bash
# Login via SSH atau gunakan Terminal di cPanel
cd ~/public_html/subdomain-anda

# Install dependencies
npm install --production
# atau jika menggunakan bun
bun install --production
```

#### 3. Setup Database

```bash
# Buat folder db dan set permission
mkdir -p db
chmod 755 db

# Generate Prisma Client
npm run prisma generate
# atau
bun run prisma generate

# Push schema ke database (ini akan membuat file custom.db)
npm run prisma db push
# atau
bun run prisma db push
```

#### 4. Initial Data

```bash
# Seed initial data (cabor default, dll)
curl -X POST https://subdomain-anda.domain.com/api/init-data
```

#### 5. Jalankan Aplikasi

**Menggunakan PM2 (Recommended):**

```bash
# Install PM2
npm install -g pm2

# Jalankan aplikasi dengan PM2
pm2 start npm --name "porprov-app" -- start

# Set PM2 untuk auto-restart saat server reboot
pm2 startup
pm2 save
```

**Atau tanpa PM2:**

```bash
# Jalankan di background
nohup npm start > app.log 2>&1 &
```

### Metode 2: Export Static HTML (Tidak Direkomendasikan untuk Aplikasi Ini)

⚠️ **TIDAK DIREKOMENDASIKAN** karena aplikasi ini menggunakan:
- Database (SQLite dengan Prisma)
- API Routes
- File uploads
- Server-side processing

Jika tetap ingin mencoba, gunakan:
```bash
npm run build
npm run export
```

## 🔧 Konfigurasi Environment Variables di Hostinger

### Di cPanel:
1. Buka **Select PHP Version**
2. Klik tab **Switch to PHP options**
3. Atau buka **Environment Variables** jika tersedia

### Atau buat file `.env.production`:
```env
NODE_ENV=production
DATABASE_URL=file:./db/custom.db

# Google Drive (opsional)
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"
GOOGLE_PROJECT_ID=your-project-id
```

## 🛠️ Troubleshooting Login Issues

### Masalah 1: Error 500 atau Internal Server Error

**Cek logs:**
```bash
# Jika menggunakan PM2
pm2 logs porprov-app

# Cek log file
tail -f app.log
```

**Solusi:**
- Pastikan database file dibuat: `ls -la db/custom.db`
- Check permission: `chmod 755 db/custom.db`
- Pastikan Prisma Client sudah di-generate: `npm run prisma generate`

### Masalah 2: Database Connection Failed

**Cek:**
```bash
# Test database connection
cd /path/to/your/app
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.$connect().then(() => console.log('✓ DB OK')).catch(e => console.error('✗ DB Error:', e))"
```

**Solusi:**
- Pastikan folder `db` ada dan writable: `mkdir -p db && chmod 755 db`
- Push ulang schema: `npm run prisma db push`

### Masalah 3: CORS Error di Browser

**Error:** "Access blocked by CORS policy"

**Solusi:**
- Sudah ditambahkan CORS headers di API routes
- Pastikan deployment menggunakan production build: `npm run build`
- Restart server setelah update: `pm2 restart porprov-app`

### Masalah 4: Login Response Tidak Terkirim

**Cek di Browser DevTools (F12):**
1. Buka tab **Network**
2. Coba login
3. Cek request ke `/api/auth/login`
4. Lihat status code dan response

**Status 404:** API route tidak terdeteksi
- Pastikan melakukan `npm run build`
- Restart server

**Status 500:** Error di server
- Cek server logs
- Pastikan database sudah di-setup

### Masalah 5: Subdomain Issues

**Jika menggunakan subdomain:**

1. Pastikan subdomain sudah di-pointing ke folder yang benar di cPanel
2. Update CORS headers jika diperlukan:
   - Edit API route untuk mengganti `*` dengan domain spesifik
   - Contoh: `'Access-Control-Allow-Origin': 'https://subdomain.domain.com'`

## 📝 Checklist Sebelum Deploy

- [ ] `.env` sudah dikonfigurasi dengan DATABASE_URL yang benar
- [ ] Jalankan `npm run build` di local untuk test build
- [ ] Upload semua file (kecuali node_modules, .next, db)
- [ ] Install dependencies di server: `npm install --production`
- [ ] Create folder `db` dengan permission 755
- [ ] Generate Prisma Client: `npm run prisma generate`
- [ ] Push database schema: `npm run prisma db push`
- [ ] Seed initial data via API: `POST /api/init-data`
- [ ] Start server dengan PM2: `pm2 start npm --name "porprov-app" -- start`
- [ ] Setup PM2 auto-start: `pm2 startup && pm2 save`
- [ ] Test login di production

## 🔍 Debug Mode

Untuk melihat detail error di production:

1. **Tambahkan log di API routes** (sudah ditambahkan):
   ```javascript
   console.log('Login attempt for:', email)
   ```

2. **Set NODE_ENV ke development temporarily** untuk detail error:
   ```bash
   export NODE_ENV=development
   pm2 restart porprov-app --update-env
   ```

3. **Cek browser console** untuk client-side errors:
   - Buka DevTools (F12)
   - Cek tab Console
   - Cek tab Network untuk failed requests

## 📞 Masalah Umum dan Solusi

### Q: Error "Database connection failed"
**A:** Pastikan:
- Folder `db` ada dan writable
- File `db/custom.db` dibuat dengan `npm run prisma db push`
- Prisma Client sudah di-generate dengan `npm run prisma generate`

### Q: Login berhasil tapi redirect tidak bekerja
**A:** Cek:
- Router configuration di Next.js
- URL setelah login
- Authentication state management (localStorage/sessionStorage)

### Q: Subdomain berbeda dengan main domain
**A:** Update CORS headers untuk mengizinkan subdomain:
```javascript
'Access-Control-Allow-Origin': 'https://subdomain.domain.com'
```

### Q: File uploads tidak bekerja di production
**A:** Pastikan:
- Folder `public/uploads` ada dan writable: `mkdir -p public/uploads && chmod 755 public/uploads`
- Google Drive sudah dikonfigurasi (opsional)

## 🚀 Testing Setelah Deploy

Setelah deploy selesai, test:

1. **Landing page:** `https://subdomain.domain.com/`
2. **Register kabupaten:**
   - Buka halaman registrasi
   - Register user baru
   - Cek di database: login ke SSH dan cek `node -e "require('@prisma/client').PrismaClient().$connect().then(() => require('@prisma/client').PrismaClient().user.findMany().then(u => console.log(u)))"`

3. **Login kabupaten:**
   - Login dengan email dan password yang baru didaftarkan
   - Pastikan redirect ke dashboard berhasil

4. **Login admin:**
   - Login dengan username "admin" dan password "12345"
   - Pastikan redirect ke admin dashboard berhasil

5. **Test API langsung:**
```bash
curl -X POST https://subdomain.domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin","password":"12345"}'
```

## 📦 File-file Penting untuk Hostinger

Upload file-file berikut:
- ✅ `.env` (dengan konfigurasi production)
- ✅ `package.json`
- ✅ `package-lock.json` atau `bun.lock`
- ✅ `prisma/schema.prisma`
- ✅ `src/` (semua source code)
- ✅ `public/` (assets dan uploads)
- ✅ `next.config.ts`
- ✅ `tsconfig.json`
- ✅ `.htaccess`

JANGAN upload:
- ❌ `node_modules/`
- ❌ `.next/`
- ❌ `db/` (folder ini akan dibuat di production)
- ❌ `.git/`

## ✅ Perbaikan yang Telah Dilakukan

1. **Database Path:** Diubah dari absolute ke relative path
2. **CORS Headers:** Ditambahkan di semua API routes
3. **Error Logging:** Ditambahkan detailed logging untuk debugging
4. **Database Connection:** Ditambahkan connection test sebelum query
5. **Error Handling:** Diperbaiki dengan better error messages
6. **Setup Script:** Dibuat script untuk setup production

## 🎯 Langkah Selanjutnya

Setelah mengikuti panduan ini:
1. Pastikan database berhasil dibuat di server
2. Test login admin dan kabupaten user
3. Cek logs untuk error
4. Test semua fitur utama

Jika masih ada masalah:
- Cek server logs: `pm2 logs porprov-app`
- Cek browser console untuk client-side errors
- Cek Network tab di DevTools untuk API requests

Semoga berhasil! 🚀
