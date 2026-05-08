# 🔄 Migration Guide: Supabase Cloud → PostgreSQL Lokal

Panduan lengkap untuk migrasi database dari Supabase cloud ke PostgreSQL lokal.

---

## 📋 Ringkasan Perubahan

### Yang Sudah Disiapkan:
✅ Schema database lengkap (40+ tables)  
✅ Backend API server (Express + PostgreSQL)  
✅ Database client adapter (Supabase-compatible)  
✅ Environment configuration  
✅ Migration scripts  
✅ Setup instructions  

### Yang Perlu Anda Lakukan:
1. Install PostgreSQL
2. Setup database
3. Install dependencies
4. Update environment variables
5. Jalankan aplikasi

---

## 🚀 Langkah-Langkah Migrasi

### **Step 1: Install PostgreSQL**

#### Windows:
1. Download dari: https://www.postgresql.org/download/windows/
2. Pilih **PostgreSQL 16** (latest)
3. Jalankan installer
4. **PENTING:** Catat password untuk user `postgres`
5. Port default: **5432**
6. Centang: PostgreSQL Server, pgAdmin 4, Command Line Tools

#### Verifikasi:
```bash
psql --version
# Output: psql (PostgreSQL) 16.x
```

---

### **Step 2: Buat Database**

#### Opsi A: Menggunakan pgAdmin 4 (GUI - Recommended)
1. Buka **pgAdmin 4**
2. Masukkan master password
3. Klik kanan **Databases** → **Create** → **Database**
4. Database name: `portal_alhamid`
5. Owner: `postgres`
6. Klik **Save**

#### Opsi B: Command Line
```bash
psql -U postgres
CREATE DATABASE portal_alhamid;
\q
```

---

### **Step 3: Import Schema**

#### Menggunakan pgAdmin 4:
1. Klik database **portal_alhamid**
2. Menu **Tools** → **Query Tool**
3. Buka file `database/schema.sql`
4. Copy semua isi file
5. Paste ke Query Tool
6. Klik **Execute** (▶️) atau F5

#### Menggunakan Command Line:
```bash
cd database
psql -U postgres -d portal_alhamid -f schema.sql
```

**Output yang diharapkan:**
```
CREATE EXTENSION
CREATE TABLE
CREATE TABLE
... (40+ tables)
CREATE INDEX
... (indexes)
CREATE FUNCTION
CREATE TRIGGER
... (triggers)
INSERT 0 5
... (sample data)
```

---

### **Step 4: Install Dependencies**

```bash
npm install
```

Dependencies baru yang ditambahkan:
- `express` - Web server
- `pg` - PostgreSQL client
- `cors` - CORS middleware
- `dotenv` - Environment variables
- `concurrently` - Run multiple commands

---

### **Step 5: Konfigurasi Environment**

1. **Copy file example:**
   ```bash
   cp .env.local.example .env.local
   ```

2. **Edit `.env.local`:**
   ```env
   # Google Analytics (tetap sama)
   VITE_GOOGLE_ANALYTICS_ID=G-1Y6FP02G5N

   # Database Mode - UBAH INI!
   VITE_DB_MODE=postgres

   # PostgreSQL Configuration - SESUAIKAN PASSWORD!
   VITE_DB_HOST=localhost
   VITE_DB_PORT=5432
   VITE_DB_NAME=portal_alhamid
   VITE_DB_USER=postgres
   VITE_DB_PASSWORD=password_anda_disini

   # Supabase (untuk fallback/cloud - opsional)
   VITE_SUPABASE_URL=https://orbcxitcvyygavtnbqjk.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. **Ganti password** dengan password postgres Anda!

---

### **Step 6: Test Koneksi Database**

```bash
# Test koneksi PostgreSQL
psql -U postgres -d portal_alhamid -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"
```

Output yang diharapkan:
```
 count 
-------
    40+
```

---

### **Step 7: Jalankan Aplikasi**

#### Opsi A: Run Semua Sekaligus (Recommended)
```bash
npm run dev:all
```

Ini akan menjalankan:
- Backend API di `http://localhost:3001`
- Frontend dev server di `http://localhost:3000`

#### Opsi B: Run Terpisah (2 Terminal)

**Terminal 1 - Backend:**
```bash
npm run backend
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

---

### **Step 8: Verifikasi**

1. **Backend Health Check:**
   Buka browser: http://localhost:3001/api/health
   
   Expected response:
   ```json
   {
     "status": "ok",
     "database": "connected",
     "timestamp": "2026-05-01T..."
   }
   ```

2. **Frontend:**
   Buka browser: http://localhost:3000
   
   Website harus bisa dibuka tanpa error.

3. **Check Console:**
   - Tidak ada error merah di browser console
   - Backend log menunjukkan "✅ Connected to PostgreSQL database"

---

## 🔄 Switch Mode Database

Anda bisa switch antara PostgreSQL lokal dan Supabase cloud dengan mudah:

### Untuk PostgreSQL Lokal:
```env
VITE_DB_MODE=postgres
```

### Untuk Supabase Cloud:
```env
VITE_DB_MODE=supabase
```

**Restart dev server** setelah mengubah mode!

---

## 📊 Struktur File Baru

```
portal-alhamid/
├── database/                    # ✨ BARU
│   ├── schema.sql              # Schema database lengkap
│   ├── setup-instructions.md   # Panduan detail
│   └── README.md               # Overview
│
├── server/                      # ✨ BARU
│   └── index.js                # Backend API server
│
├── src/
│   └── lib/
│       ├── dbClient.js         # ✨ BARU - Database adapter
│       └── customSupabaseClient.js  # Updated (deprecated)
│
├── tools/
│   └── migrate-imports.js      # ✨ BARU - Migration script
│
├── .env.local.example          # ✨ BARU - Template env
├── .env.local                  # Your config (gitignored)
└── MIGRATION_GUIDE.md          # ✨ BARU - This file
```

---

## 🛠️ Troubleshooting

### ❌ Error: "psql: command not found"
**Solusi:**
- PostgreSQL belum terinstall
- Atau PATH belum diset
- Restart terminal setelah install
- Atau gunakan full path: `C:\Program Files\PostgreSQL\16\bin\psql`

### ❌ Error: "password authentication failed"
**Solusi:**
- Password salah di `.env.local`
- Cek password yang Anda buat saat install PostgreSQL
- Update `VITE_DB_PASSWORD` di `.env.local`

### ❌ Error: "database does not exist"
**Solusi:**
- Database belum dibuat
- Ulangi Step 2 (Buat Database)

### ❌ Error: "port 5432 already in use"
**Solusi:**
- Ada PostgreSQL lain yang running
- Stop service lain
- Atau ubah port di `.env.local` dan `server/index.js`

### ❌ Error: "Cannot connect to backend API"
**Solusi:**
- Backend belum running
- Jalankan `npm run backend` di terminal terpisah
- Atau gunakan `npm run dev:all`

### ❌ Error: "relation does not exist"
**Solusi:**
- Schema belum diimport
- Ulangi Step 3 (Import Schema)
- Pastikan tidak ada error saat import

### ❌ Frontend error: "Failed to fetch"
**Solusi:**
- Backend tidak running
- Check backend di http://localhost:3001/api/health
- Pastikan CORS enabled (sudah dihandle di server)

---

## 📦 Export Data dari Supabase (Opsional)

Jika Anda ingin migrate data existing dari Supabase:

### 1. Export dari Supabase Dashboard:
1. Login ke https://app.supabase.com
2. Pilih project Anda
3. Menu **Database** → **Backups**
4. Download backup (SQL format)

### 2. Import ke PostgreSQL Lokal:
```bash
psql -U postgres -d portal_alhamid -f backup.sql
```

### 3. Atau Export per Table:
```sql
-- Di Supabase SQL Editor
COPY berita TO '/tmp/berita.csv' CSV HEADER;
COPY kegiatan TO '/tmp/kegiatan.csv' CSV HEADER;
-- dst...
```

Lalu import ke PostgreSQL:
```bash
psql -U postgres -d portal_alhamid -c "\COPY berita FROM 'berita.csv' CSV HEADER"
```

---

## 🔐 Security Best Practices

### 1. Jangan Commit Secrets
Pastikan `.env.local` ada di `.gitignore`:
```bash
echo ".env.local" >> .gitignore
```

### 2. Ganti Password Default
```sql
-- Login sebagai postgres
psql -U postgres

-- Ganti password
ALTER USER postgres WITH PASSWORD 'password_baru_yang_kuat';
```

### 3. Buat User Database Terpisah
```sql
-- Buat user baru
CREATE USER alhamid_user WITH PASSWORD 'password_kuat_123';

-- Berikan akses
GRANT ALL PRIVILEGES ON DATABASE portal_alhamid TO alhamid_user;

-- Connect ke database
\c portal_alhamid

-- Berikan akses ke tables
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO alhamid_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO alhamid_user;
```

Update `.env.local`:
```env
VITE_DB_USER=alhamid_user
VITE_DB_PASSWORD=password_kuat_123
```

### 4. Backup Database Berkala
```bash
# Backup
pg_dump -U postgres portal_alhamid > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres -d portal_alhamid < backup_20260501.sql
```

---

## 📚 Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [pgAdmin Documentation](https://www.pgadmin.org/docs/)
- [Node.js pg Library](https://node-postgres.com/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

---

## ✅ Migration Checklist

Gunakan checklist ini untuk memastikan semua langkah sudah dilakukan:

- [ ] PostgreSQL 16 terinstall
- [ ] pgAdmin 4 bisa dibuka
- [ ] Database `portal_alhamid` sudah dibuat
- [ ] Schema sudah diimport (40+ tables)
- [ ] Dependencies sudah diinstall (`npm install`)
- [ ] File `.env.local` sudah dibuat dan dikonfigurasi
- [ ] Password PostgreSQL sudah diset di `.env.local`
- [ ] `VITE_DB_MODE=postgres` di `.env.local`
- [ ] Backend API bisa running (`npm run backend`)
- [ ] Health check berhasil (http://localhost:3001/api/health)
- [ ] Frontend bisa running (`npm run dev`)
- [ ] Website bisa dibuka tanpa error
- [ ] Test CRUD operations (create, read, update, delete)
- [ ] Data dari Supabase sudah dimigrate (opsional)

---

## 🎉 Selesai!

Selamat! Aplikasi Anda sekarang menggunakan PostgreSQL lokal.

**Keuntungan:**
- ✅ Full control atas database
- ✅ Tidak perlu internet untuk development
- ✅ Lebih cepat (no network latency)
- ✅ Gratis tanpa limit
- ✅ Bisa switch ke Supabase kapan saja

**Next Steps:**
1. Test semua fitur aplikasi
2. Migrate data dari Supabase (jika ada)
3. Setup backup otomatis
4. Implement proper authentication
5. Add file upload handling

---

**Butuh bantuan?** Silakan tanya! 🚀
