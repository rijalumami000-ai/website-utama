# 🔧 Troubleshooting Guide

## ❌ Masalah: Halaman Blank Hitam

### Gejala:
- Browser menampilkan halaman hitam/blank
- Tidak ada konten yang muncul
- Console browser mungkin menunjukkan error

### Penyebab Umum:

#### 1. **Mode PostgreSQL Belum Siap**
Jika `VITE_DB_MODE=postgres` tapi backend belum sempurna, aplikasi akan error.

**Solusi:**
```env
# Edit .env.local
VITE_DB_MODE=supabase
```

Restart dev server:
```bash
# Stop (Ctrl+C) lalu
npm run dev
```

#### 2. **Backend API Tidak Running**
PostgreSQL mode membutuhkan backend API running.

**Cek Backend:**
```bash
# Test health check
curl http://localhost:3001/api/health
```

**Solusi:**
```bash
# Jalankan backend di terminal terpisah
npm run backend
```

#### 3. **Database Connection Error**
Password PostgreSQL salah atau database tidak ada.

**Solusi:**
```bash
# Cek password di .env.local
# Pastikan sesuai dengan password PostgreSQL Anda

# Test koneksi manual
psql -U postgres -d portal_alhamid -c "SELECT 1;"
```

#### 4. **Browser Cache**
Cache browser menyimpan versi lama.

**Solusi:**
- Tekan `Ctrl + Shift + R` (hard refresh)
- Atau buka DevTools (F12) → Network tab → Centang "Disable cache"

#### 5. **JavaScript Error**
Ada error di console browser.

**Cara Cek:**
1. Buka browser DevTools (F12)
2. Lihat tab **Console**
3. Cari error merah

**Error Umum:**

**a) "Failed to fetch"**
```
Solusi: Backend tidak running atau CORS error
- Jalankan: npm run backend
- Cek: http://localhost:3001/api/health
```

**b) "Cannot read property 'from' of undefined"**
```
Solusi: dbClient tidak terinisialisasi
- Cek VITE_DB_MODE di .env.local
- Restart dev server
```

**c) "Network Error"**
```
Solusi: Backend tidak bisa diakses
- Pastikan backend running di port 3001
- Cek firewall tidak block port 3001
```

---

## 🔄 Mode Switching

### Switch ke Supabase (Cloud)

**Kapan:** Untuk development cepat tanpa setup database lokal

```env
# .env.local
VITE_DB_MODE=supabase
```

**Keuntungan:**
- ✅ Tidak perlu backend API
- ✅ Tidak perlu PostgreSQL lokal
- ✅ Langsung jalan

**Kekurangan:**
- ❌ Perlu internet
- ❌ Ada limit free tier
- ❌ Data di cloud

### Switch ke PostgreSQL (Lokal)

**Kapan:** Untuk production atau development offline

```env
# .env.local
VITE_DB_MODE=postgres
```

**Keuntungan:**
- ✅ Offline development
- ✅ Full control
- ✅ Unlimited storage

**Kekurangan:**
- ❌ Perlu setup PostgreSQL
- ❌ Perlu backend API running
- ❌ Lebih kompleks

**Checklist sebelum switch ke PostgreSQL:**
- [ ] PostgreSQL terinstall
- [ ] Database `portal_alhamid` sudah dibuat
- [ ] Schema sudah diimport
- [ ] Password benar di `.env.local`
- [ ] Backend API running (`npm run backend`)
- [ ] Health check OK (`http://localhost:3001/api/health`)

---

## 🐛 Debug Step-by-Step

### Step 1: Cek Environment Variables

```bash
# Lihat .env.local
cat .env.local

# Pastikan ada:
# - VITE_DB_MODE
# - VITE_DB_PASSWORD (jika mode postgres)
```

### Step 2: Cek Backend (jika mode postgres)

```bash
# Test backend health
curl http://localhost:3001/api/health

# Expected response:
# {"status":"ok","database":"connected","timestamp":"..."}
```

### Step 3: Cek Frontend

```bash
# Lihat log dev server
# Pastikan tidak ada error merah
```

### Step 4: Cek Browser Console

1. Buka http://localhost:3000
2. Tekan F12 (DevTools)
3. Tab **Console**
4. Lihat error (jika ada)

### Step 5: Cek Network Tab

1. DevTools → Tab **Network**
2. Refresh halaman (F5)
3. Lihat request yang gagal (merah)
4. Klik request → Tab **Response** untuk lihat error

---

## 🔍 Error Messages & Solutions

### "ECONNREFUSED"
```
Error: connect ECONNREFUSED 127.0.0.1:3001
```

**Penyebab:** Backend tidak running

**Solusi:**
```bash
npm run backend
```

---

### "password authentication failed"
```
Error: password authentication failed for user "postgres"
```

**Penyebab:** Password salah di `.env.local`

**Solusi:**
```bash
# Edit .env.local
VITE_DB_PASSWORD=password_yang_benar

# Restart backend
npm run backend
```

---

### "database does not exist"
```
Error: database "portal_alhamid" does not exist
```

**Penyebab:** Database belum dibuat

**Solusi:**
```bash
# Buat database
psql -U postgres -c "CREATE DATABASE portal_alhamid;"

# Import schema
psql -U postgres -d portal_alhamid -f database/schema.sql
```

---

### "relation does not exist"
```
Error: relation "berita" does not exist
```

**Penyebab:** Schema belum diimport

**Solusi:**
```bash
# Import schema
psql -U postgres -d portal_alhamid -f database/schema.sql
```

---

### "CORS Error"
```
Access to fetch at 'http://localhost:3001/api/...' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Penyebab:** CORS tidak enabled di backend

**Solusi:** Sudah dihandle di `server/index.js`, restart backend:
```bash
npm run backend
```

---

## 🚀 Quick Fix Commands

### Reset Everything

```bash
# 1. Stop semua process (Ctrl+C di semua terminal)

# 2. Clear node_modules (optional)
rm -rf node_modules
npm install

# 3. Reset .env.local ke Supabase mode
# Edit .env.local:
VITE_DB_MODE=supabase

# 4. Restart dev server
npm run dev
```

### Test PostgreSQL Mode

```bash
# Terminal 1: Backend
npm run backend

# Terminal 2: Frontend
npm run dev

# Terminal 3: Test
curl http://localhost:3001/api/health
curl http://localhost:3000
```

### Run Both (Recommended)

```bash
# Jalankan backend + frontend sekaligus
npm run dev:all
```

---

## 📊 Diagnostic Script

Saya sudah buatkan script untuk diagnosa otomatis:

```bash
# Jalankan diagnostic
powershell -ExecutionPolicy Bypass -File diagnose.ps1
```

Script akan cek:
- ✅ PostgreSQL terinstall
- ✅ Database exists
- ✅ Backend running
- ✅ Frontend running
- ✅ Environment variables
- ✅ Network connectivity

---

## 💡 Tips

### Development Workflow

**Untuk development sehari-hari:**
1. Gunakan mode Supabase (lebih simple)
2. Switch ke PostgreSQL hanya untuk testing production setup

**Untuk production:**
1. Gunakan PostgreSQL lokal atau cloud
2. Setup backup otomatis
3. Monitor logs

### Performance

**Jika aplikasi lambat:**
1. Cek network tab di DevTools
2. Lihat query yang lambat
3. Tambah index di database
4. Enable caching

---

## 📞 Butuh Bantuan?

Jika masih ada masalah:

1. **Cek log lengkap:**
   - Frontend: Terminal yang running `npm run dev`
   - Backend: Terminal yang running `npm run backend`
   - Browser: DevTools Console (F12)

2. **Screenshot error:**
   - Console error
   - Network tab
   - Terminal output

3. **Info sistem:**
   - OS: Windows
   - Node version: `node --version`
   - PostgreSQL version: `psql --version`

---

## ✅ Checklist Sebelum Deploy

- [ ] Database backup setup
- [ ] Environment variables production
- [ ] CORS configured untuk domain production
- [ ] SSL/HTTPS enabled
- [ ] Error logging setup
- [ ] Monitoring setup
- [ ] Rate limiting enabled
- [ ] Security headers configured

---

**Last Updated:** 2026-05-01
