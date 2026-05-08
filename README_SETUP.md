# 🚀 Portal Al-Hamid - Setup Complete!

## ✅ Status Sistem

### Database
- **PostgreSQL 18** ✅ Terinstall
- **Database:** `portal_alhamid` ✅ Dibuat
- **Tables:** 29 tables ✅ Diimport
- **Connection:** ✅ OK

### Backend API
- **Server:** Express.js
- **Port:** 3001
- **Status:** ✅ Running
- **Health Check:** http://localhost:3001/api/health

### Frontend
- **Framework:** React + Vite
- **Port:** 3000
- **Status:** ✅ Running
- **URL:** http://localhost:3000

### Mode Saat Ini
- **Database Mode:** Supabase (Cloud)
- **Alasan:** Lebih stabil untuk development awal

---

## 🌐 Akses Aplikasi

### Local
```
http://localhost:3000
```

### Network (dari device lain di jaringan yang sama)
```
http://192.168.1.3:3000
```

---

## 🔄 Mode Database

### Mode Supabase (Saat Ini) ✅

**Keuntungan:**
- ✅ Tidak perlu backend API
- ✅ Langsung jalan
- ✅ Data tersinkron di cloud
- ✅ Cocok untuk development

**Cara Aktifkan:**
```env
# .env.local
VITE_DB_MODE=supabase
```

### Mode PostgreSQL (Lokal)

**Keuntungan:**
- ✅ Offline development
- ✅ Full control
- ✅ Unlimited storage
- ✅ Cocok untuk production

**Cara Aktifkan:**
```env
# .env.local
VITE_DB_MODE=postgres
```

**Requirements:**
1. Backend API harus running: `npm run backend`
2. PostgreSQL harus running
3. Password harus benar di `.env.local`

---

## 📁 Struktur File Baru

```
portal-alhamid/
├── database/
│   ├── schema.sql              # Schema database (29 tables)
│   ├── setup-simple.ps1        # Script setup database
│   ├── quick-setup.bat         # Shortcut setup
│   └── README.md               # Dokumentasi database
│
├── server/
│   └── index.js                # Backend API server
│
├── src/lib/
│   ├── dbClient.js             # Database adapter (NEW)
│   └── customSupabaseClient.js # Backward compatibility
│
├── .env.local                  # Environment config
├── .env.local.example          # Template
│
├── setup-env.ps1               # Setup password
├── diagnose.ps1                # Diagnostic tool
│
├── MIGRATION_GUIDE.md          # Panduan migrasi lengkap
├── TROUBLESHOOTING.md          # Panduan troubleshooting
└── README_SETUP.md             # File ini
```

---

## 🎯 Commands

### Development

```bash
# Jalankan frontend saja (mode Supabase)
npm run dev

# Jalankan backend saja (untuk mode PostgreSQL)
npm run backend

# Jalankan keduanya sekaligus
npm run dev:all
```

### Database

```bash
# Setup database dari awal
powershell -ExecutionPolicy Bypass -File database\setup-simple.ps1

# Update password
powershell -ExecutionPolicy Bypass -File setup-env.ps1

# Test koneksi
psql -U postgres -d portal_alhamid -c "SELECT COUNT(*) FROM berita;"
```

### Diagnostic

```bash
# Cek status sistem
powershell -ExecutionPolicy Bypass -File diagnose.ps1
```

### Build

```bash
# Build untuk production
npm run build

# Preview production build
npm run preview
```

---

## 🐛 Troubleshooting

### Halaman Blank Hitam

**Cek 1: Browser Console**
1. Tekan F12
2. Tab Console
3. Lihat error merah

**Cek 2: Mode Database**
```bash
# Lihat .env.local
cat .env.local | grep VITE_DB_MODE

# Jika postgres, pastikan backend running
curl http://localhost:3001/api/health
```

**Cek 3: Clear Cache**
- Tekan Ctrl + Shift + R (hard refresh)
- Atau Ctrl + Shift + Delete (clear cache)

**Quick Fix:**
```bash
# Switch ke mode Supabase
# Edit .env.local:
VITE_DB_MODE=supabase

# Restart
npm run dev
```

### Backend Error

```bash
# Cek log backend
# Lihat terminal yang running npm run backend

# Test health check
curl http://localhost:3001/api/health

# Restart backend
# Ctrl+C lalu npm run backend
```

### Database Error

```bash
# Test koneksi
psql -U postgres -d portal_alhamid -c "SELECT 1;"

# Jika error password, update:
powershell -ExecutionPolicy Bypass -File setup-env.ps1
```

**Lihat:** `TROUBLESHOOTING.md` untuk panduan lengkap

---

## 📊 Database Schema

### Tables Utama

**Profil & Identitas:**
- `profil_pesantren` - Info pesantren
- `visi_misi` - Visi & misi
- `pengasuh` - Data pengasuh

**Konten:**
- `berita` - Artikel berita
- `kategori_berita` - Kategori berita
- `kegiatan` - Kegiatan pesantren
- `galeri_foto` - Galeri foto
- `kategori_galeri` - Kategori galeri
- `video` - Video YouTube

**Pendidikan:**
- `lembaga_formal` - MTs, MA, MAI
- `pendidikan_nonformal` - Diniyah, Murottal
- `guru_diniyah` - Data guru diniyah
- `guru_pmq` - Data guru PMQ

**PSB:**
- `gelombang_psb` - Gelombang pendaftaran
- `pendaftaran_psb` - Data pendaftar
- `informasi_psb` - Informasi PSB
- `brosur_psb` - Brosur download

**Lainnya:**
- `fasilitas` - Fasilitas pesantren
- `prestasi` - Prestasi santri
- `alumni` - Data alumni
- `testimonial` - Testimonial
- `kontak_sosial` - Social media
- `kotak_saran` - Kotak saran
- `admin_users` - User admin
- `security_logs` - Log aktivitas
- `seo_settings` - SEO per halaman
- `site_settings` - Konfigurasi site

**Total:** 29 tables

---

## 🔐 Security

### Environment Variables

**JANGAN commit `.env.local` ke Git!**

File `.gitignore` sudah include:
```
.env.local
.env.*.local
```

### Password

**Ganti password default PostgreSQL:**
```sql
-- Login sebagai postgres
psql -U postgres

-- Ganti password
ALTER USER postgres WITH PASSWORD 'password_baru_yang_kuat';
```

### Backup

**Setup backup otomatis:**
```bash
# Manual backup
pg_dump -U postgres portal_alhamid > backup_$(date +%Y%m%d).sql

# Restore
psql -U postgres -d portal_alhamid < backup_20260501.sql
```

---

## 📚 Dokumentasi

### File Dokumentasi

- **MIGRATION_GUIDE.md** - Panduan migrasi lengkap
- **TROUBLESHOOTING.md** - Panduan troubleshooting
- **database/README.md** - Dokumentasi database
- **database/setup-instructions.md** - Setup detail

### Online Resources

- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [React Docs](https://react.dev/)
- [Vite Docs](https://vitejs.dev/)
- [Supabase Docs](https://supabase.com/docs)

---

## 🎉 Next Steps

### 1. Test Aplikasi
- Buka http://localhost:3000
- Test semua halaman
- Cek responsive design

### 2. Migrate Data (Opsional)
Jika ada data di Supabase yang ingin dipindah ke PostgreSQL lokal:
```bash
# Export dari Supabase
# Import ke PostgreSQL
```

### 3. Development
- Mulai develop fitur baru
- Test dengan data dummy
- Setup Git workflow

### 4. Production Setup
- Setup server production
- Configure domain & SSL
- Setup backup otomatis
- Enable monitoring

---

## ✅ Checklist

### Setup Awal
- [x] PostgreSQL terinstall
- [x] Database dibuat
- [x] Schema diimport
- [x] Dependencies terinstall
- [x] Environment configured
- [x] Backend API setup
- [x] Frontend running

### Development
- [ ] Test semua fitur
- [ ] Add sample data
- [ ] Test CRUD operations
- [ ] Test file upload
- [ ] Test authentication
- [ ] Test responsive design

### Production
- [ ] Setup production database
- [ ] Configure environment
- [ ] Setup backup
- [ ] Setup monitoring
- [ ] Setup SSL
- [ ] Configure domain
- [ ] Security audit
- [ ] Performance optimization

---

## 💡 Tips

### Development Workflow

**Untuk development sehari-hari:**
```bash
# Mode Supabase (recommended)
VITE_DB_MODE=supabase
npm run dev
```

**Untuk testing production setup:**
```bash
# Mode PostgreSQL
VITE_DB_MODE=postgres
npm run dev:all
```

### Performance

**Optimize queries:**
- Gunakan index
- Limit hasil query
- Cache data yang sering diakses

**Optimize frontend:**
- Lazy loading components
- Image optimization
- Code splitting

---

## 📞 Support

Jika ada masalah:

1. **Jalankan diagnostic:**
   ```bash
   powershell -ExecutionPolicy Bypass -File diagnose.ps1
   ```

2. **Cek dokumentasi:**
   - TROUBLESHOOTING.md
   - MIGRATION_GUIDE.md

3. **Cek logs:**
   - Frontend: Terminal npm run dev
   - Backend: Terminal npm run backend
   - Browser: DevTools Console (F12)

---

**Setup Date:** 2026-05-01  
**PostgreSQL Version:** 18.3  
**Node Version:** 24.15.0  
**Database:** portal_alhamid (29 tables)

🎊 **Selamat! Setup berhasil!** 🎊
