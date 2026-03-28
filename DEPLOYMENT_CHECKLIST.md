# 📋 Checklist Deployment ke Hostinger

## Sebelum Upload ke Hostinger

### 1. Local Testing
- [ ] Build aplikasi di local: `bun run build`
- [ ] Test aplikasi di local production mode: `NODE_ENV=production bun run build && bun start`
- [ ] Pastikan semua fitur bekerja di local

### 2. Environment Configuration
- [ ] Update `.env` dengan relative path:
  ```env
  DATABASE_URL=file:./db/custom.db
  ```
- [ ] Konfigurasi Google Drive (opsional):
  ```env
  GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
  GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"
  GOOGLE_PROJECT_ID=your-project-id
  ```

### 3. File Preparation
- [ ] Hapus folder `node_modules`, `.next`, dan `db`
- [ ] Compress semua file ke zip/tar.gz
- [ ] Pastikan file berikut ada di archive:
  - `package.json`
  - `package-lock.json` atau `bun.lock`
  - `.env`
  - `prisma/schema.prisma`
  - `src/` (semua source code)
  - `public/`
  - `next.config.ts`
  - `tsconfig.json`
  - `.htaccess`

## Setelah Upload ke Hostinger

### 4. Server Setup
- [ ] Login ke server via SSH atau cPanel Terminal
- [ ] Navigate ke folder aplikasi: `cd ~/public_html/your-subdomain`
- [ ] Install dependencies:
  ```bash
  npm install --production
  # atau
  bun install --production
  ```

### 5. Database Setup
- [ ] Create db folder: `mkdir -p db`
- [ ] Set folder permission: `chmod 755 db`
- [ ] Generate Prisma Client:
  ```bash
  npm run prisma generate
  # atau
  bun run prisma generate
  ```
- [ ] Push database schema:
  ```bash
  npm run prisma db push
  # atau
  bun run prisma db push
  ```
- [ ] Verify database created: `ls -la db/custom.db`

### 6. Initial Data
- [ ] Seed initial cabors:
  ```bash
  curl -X POST https://your-subdomain.domain.com/api/init-data
  ```
- [ ] Verify data seeded (check response)

### 7. Start Application
- [ ] Install PM2 globally: `npm install -g pm2`
- [ ] Start app with PM2:
  ```bash
  pm2 start npm --name "porprov-app" -- start
  ```
- [ ] Check app status: `pm2 status`
- [ ] View logs: `pm2 logs porprov-app`
- [ ] Setup PM2 auto-start:
  ```bash
  pm2 startup
  pm2 save
  ```

## Testing di Production

### 8. Landing Page
- [ ] Buka `https://your-subdomain.domain.com/`
- [ ] Pastikan halaman muncul dengan benar
- [ ] Check browser console untuk errors (F12)

### 9. Admin Login Test
- [ ] Buka DevTools (F12) → Tab Network
- [ ] Coba login dengan username: `admin`, password: `12345`
- [ ] Check request ke `/api/auth/login`
- [ ] Pastikan response status 200
- [ ] Pastikan redirect ke admin dashboard berhasil
- [ ] Check PM2 logs: `pm2 logs porprov-app`

### 10. Kabupaten Registration Test
- [ ] Register akun kabupaten baru
- [ ] Check request ke `/api/auth/register`
- [ ] Pastikan registration berhasil
- [ ] Login dengan akun baru
- [ ] Pastikan redirect ke dashboard publik berhasil

### 11. API Direct Test
- [ ] Test login API via curl:
  ```bash
  curl -X POST https://your-subdomain.domain.com/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin","password":"12345"}'
  ```
- [ ] Pastikan response JSON valid
- [ ] Pastikan token dan user data dikembalikan

### 12. File Upload Test
- [ ] Test upload file atlet
- [ ] Test upload file official
- [ ] Test upload bukti pembayaran
- [ ] Pastikan folder `public/uploads` dibuat
- [ ] Check permission: `ls -la public/uploads`

## Troubleshooting

### Jika Login Tidak Berfungsi

#### Step 1: Check Server Logs
```bash
pm2 logs porprov-app --lines 50
```

Cari error seperti:
- "Database connection failed"
- "Database file not found"
- "Permission denied"

#### Step 2: Check Database File
```bash
ls -la db/
```
Pastikan `custom.db` ada dan memiliki permission yang benar.

#### Step 3: Check Database Connection
```bash
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.$connect().then(() => console.log('✓ DB OK')).catch(e => console.error('✗ DB Error:', e))"
```

#### Step 4: Rebuild jika Perlu
```bash
# Stop app
pm2 stop porprov-app

# Rebuild
npm run build
# atau
bun run build

# Restart app
pm2 restart porprov-app
```

#### Step 5: Check Environment Variables
```bash
# Check .env file
cat .env

# Pastikan DATABASE_URL menggunakan relative path
# DATABASE_URL=file:./db/custom.db
```

#### Step 6: Test API Langsung
```bash
curl -v -X POST https://your-subdomain.domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin","password":"12345"}'
```

Lihat:
- HTTP status code
- Response headers
- Response body

### Jika Error 404 pada API Routes

1. Pastikan `npm run build` sudah dijalankan
2. Pastikan `.next` folder dibuat setelah build
3. Restart aplikasi: `pm2 restart porprov-app`

### Jika CORS Error

1. Pastikan API routes sudah ter-update dengan CORS headers
2. Rebuild aplikasi
3. Restart aplikasi

### Jika Database Permission Error

```bash
# Set correct permissions
chmod 755 db
chmod 644 db/custom.db
```

## Maintenance

### Restart Aplikasi
```bash
pm2 restart porprov-app
```

### View Real-time Logs
```bash
pm2 logs porprov-app
```

### Stop Aplikasi
```bash
pm2 stop porprov-app
```

### Delete Aplikasi
```bash
pm2 delete porprov-app
```

### Update Aplikasi
1. Upload file-file baru
2. Install dependencies baru: `npm install --production`
3. Rebuild: `npm run build`
4. Restart: `pm2 restart porprov-app`

### Update Database Schema
```bash
npm run prisma generate
npm run prisma db push
pm2 restart porprov-app
```

## Monitoring

### Check Server Resources
```bash
# CPU & Memory
pm2 monit

# Disk Space
df -h

# Memory Usage
free -m
```

### Check Application Status
```bash
pm2 status
pm2 list
```

## Security Checklist

- [ ] Ganti password admin default (12345) di production
- [ ] Gunakan hashed password untuk production
- [ ] Set proper file permissions:
  - Folders: 755
  - Files: 644
- [ ] HTTPS enabled (biasanya sudah di Hostinger)
- [ ] Jangan commit `.env` ke git
- [ ] Ganti Google Drive private key jika kompromis
- [ ] Regular backup database

## Backup Strategy

### Backup Database
```bash
# Copy database file
cp db/custom.db db/custom.db.backup.$(date +%Y%m%d)

# Atau download via SFTP
```

### Backup Configuration
```bash
# Backup .env
cp .env .env.backup
```

### Automated Backup (Optional)
```bash
# Add to crontab for daily backup
crontab -e

# Add line for daily backup at 2 AM
0 2 * * * cp /path/to/app/db/custom.db /path/to/backups/custom.db.$(date +\%Y\%m\%d)
```

## Contact Support

Jika masih ada masalah:
1. Collect logs: `pm2 logs porprov-app --lines 100 > error-logs.txt`
2. Collect error screenshots
3. Document steps to reproduce
4. Check Hostinger support documentation

## Final Notes

- ✅ Database menggunakan relative path untuk portability
- ✅ CORS headers sudah ditambahkan
- ✅ Error logging sudah diperbaiki
- ✅ PM2 untuk process management
- ✅ Auto-restart dengan PM2
- ✅ Detailed error messages untuk debugging

---

**Dibuat untuk:** Porprov V Maluku Utara 2026
**Last Updated:** 2026
**Platform:** Hostinger Node.js Hosting
