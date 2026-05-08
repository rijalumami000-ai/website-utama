# 🐘 Setup PostgreSQL Lokal - Portal Al-Hamid

## 📋 Langkah 1: Install PostgreSQL

### Download & Install
1. Download PostgreSQL 16 dari: https://www.postgresql.org/download/windows/
2. Jalankan installer (postgresql-16.x-windows-x64.exe)
3. Ikuti wizard instalasi:
   - **Password**: Buat password untuk user `postgres` (CATAT PASSWORD INI!)
   - **Port**: 5432 (default)
   - **Locale**: Default
   - **Components**: Centang semua (PostgreSQL Server, pgAdmin 4, Command Line Tools)

### Verifikasi Instalasi
Setelah instalasi selesai, buka Command Prompt dan test:
```bash
psql --version
```

Jika muncul versi PostgreSQL, instalasi berhasil!

---

## 📋 Langkah 2: Buat Database

### Opsi A: Menggunakan pgAdmin 4 (GUI - Recommended untuk Pemula)

1. Buka **pgAdmin 4** dari Start Menu
2. Masukkan master password (yang Anda buat saat install)
3. Klik kanan pada **Databases** → **Create** → **Database**
4. Isi form:
   - **Database name**: `portal_alhamid`
   - **Owner**: `postgres`
5. Klik **Save**

### Opsi B: Menggunakan Command Line

```bash
# Login ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE portal_alhamid;

# Keluar
\q
```

---

## 📋 Langkah 3: Import Schema

### Menggunakan pgAdmin 4:

1. Di pgAdmin, klik database **portal_alhamid**
2. Klik menu **Tools** → **Query Tool**
3. Buka file `database/schema.sql` (copy semua isinya)
4. Paste ke Query Tool
5. Klik tombol **Execute** (▶️) atau tekan F5
6. Tunggu sampai selesai (akan muncul pesan sukses)

### Menggunakan Command Line:

```bash
# Masuk ke folder database
cd database

# Import schema
psql -U postgres -d portal_alhamid -f schema.sql
```

---

## 📋 Langkah 4: Konfigurasi Environment Variables

1. Copy file `.env.local.example` menjadi `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` dan sesuaikan:
   ```env
   # Ubah mode ke postgres
   VITE_DB_MODE=postgres
   
   # Sesuaikan password dengan yang Anda buat saat install
   VITE_DB_PASSWORD=password_anda_disini
   ```

---

## 📋 Langkah 5: Setup Backend API (Node.js)

Karena browser tidak bisa langsung connect ke PostgreSQL, kita perlu backend API sederhana.

### Install Dependencies:
```bash
npm install express pg cors dotenv
```

### Jalankan Backend:
```bash
npm run backend
```

Backend akan berjalan di `http://localhost:3001`

---

## 📋 Langkah 6: Update Import Statements

Ganti semua import dari `customSupabaseClient` ke `dbClient`:

**Sebelum:**
```javascript
import customSupabaseClient from '@/lib/customSupabaseClient';
```

**Sesudah:**
```javascript
import dbClient from '@/lib/dbClient';
```

Atau gunakan script otomatis:
```bash
npm run migrate:imports
```

---

## 📋 Langkah 7: Jalankan Aplikasi

```bash
# Terminal 1: Backend API
npm run backend

# Terminal 2: Frontend Dev Server
npm run dev
```

Buka browser: `http://localhost:3000`

---

## 🔄 Switch antara PostgreSQL dan Supabase

Edit `.env.local`:

**Untuk PostgreSQL Lokal:**
```env
VITE_DB_MODE=postgres
```

**Untuk Supabase Cloud:**
```env
VITE_DB_MODE=supabase
```

Restart dev server setelah mengubah mode.

---

## 🛠️ Troubleshooting

### Error: "psql: command not found"
- PostgreSQL belum terinstall atau PATH belum diset
- Restart terminal/command prompt setelah install
- Atau gunakan full path: `C:\Program Files\PostgreSQL\16\bin\psql`

### Error: "password authentication failed"
- Password salah
- Cek file `.env.local` dan pastikan password benar

### Error: "database does not exist"
- Database belum dibuat
- Ulangi Langkah 2

### Error: "port 5432 already in use"
- Ada PostgreSQL lain yang running
- Stop service lain atau ubah port di `.env.local`

### Error: "Cannot connect to backend API"
- Backend belum running
- Jalankan `npm run backend` di terminal terpisah

---

## 📊 Monitoring Database

### Menggunakan pgAdmin 4:
1. Buka pgAdmin 4
2. Expand **Servers** → **PostgreSQL 16** → **Databases** → **portal_alhamid**
3. Klik **Schemas** → **public** → **Tables**
4. Klik kanan table → **View/Edit Data** → **All Rows**

### Menggunakan Command Line:
```bash
# Login ke database
psql -U postgres -d portal_alhamid

# Lihat semua tabel
\dt

# Query data
SELECT * FROM berita LIMIT 10;

# Keluar
\q
```

---

## 🔐 Keamanan

⚠️ **PENTING untuk Production:**

1. **Jangan commit `.env.local`** ke Git
2. **Ganti password default** postgres
3. **Buat user database terpisah** (jangan pakai user postgres)
4. **Enable SSL** untuk koneksi database
5. **Backup database** secara berkala

### Membuat User Database Terpisah:
```sql
-- Login sebagai postgres
psql -U postgres

-- Buat user baru
CREATE USER alhamid_user WITH PASSWORD 'password_kuat_disini';

-- Berikan akses ke database
GRANT ALL PRIVILEGES ON DATABASE portal_alhamid TO alhamid_user;

-- Berikan akses ke semua tabel
\c portal_alhamid
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO alhamid_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO alhamid_user;
```

Lalu update `.env.local`:
```env
VITE_DB_USER=alhamid_user
VITE_DB_PASSWORD=password_kuat_disini
```

---

## 📚 Resources

- PostgreSQL Documentation: https://www.postgresql.org/docs/
- pgAdmin Documentation: https://www.pgadmin.org/docs/
- Node.js pg Library: https://node-postgres.com/

---

## ✅ Checklist Setup

- [ ] PostgreSQL 16 terinstall
- [ ] pgAdmin 4 bisa dibuka
- [ ] Database `portal_alhamid` sudah dibuat
- [ ] Schema sudah diimport (40+ tables)
- [ ] File `.env.local` sudah dikonfigurasi
- [ ] Backend API dependencies terinstall
- [ ] Backend API bisa running
- [ ] Frontend bisa connect ke database
- [ ] Test CRUD operations berhasil

---

Jika ada pertanyaan atau error, silakan tanyakan! 🚀
