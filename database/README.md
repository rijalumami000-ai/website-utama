# 📁 Database Directory

Folder ini berisi semua file terkait database PostgreSQL lokal.

## 📄 Files

### `schema.sql`
Schema database lengkap untuk Portal Al-Hamid, berisi:
- **40+ Tables** untuk semua fitur aplikasi
- **Indexes** untuk optimasi query
- **Triggers** untuk auto-update timestamps
- **Views** untuk reporting
- **Sample data** untuk testing

### `setup-instructions.md`
Panduan lengkap step-by-step untuk:
- Install PostgreSQL di Windows
- Setup database lokal
- Import schema
- Konfigurasi environment variables
- Troubleshooting

## 🗂️ Database Structure

### Core Tables
- `profil_pesantren` - Informasi pesantren
- `visi_misi` - Visi & misi
- `pengasuh` - Data pengasuh

### Content Tables
- `berita` - Artikel berita
- `kegiatan` - Kegiatan pesantren
- `galeri_foto` - Galeri foto
- `video` - Video YouTube

### Education Tables
- `lembaga_formal` - MTs, MA, MAI
- `pendidikan_nonformal` - Diniyah, Murottal
- `guru_diniyah` - Data guru diniyah
- `guru_pmq` - Data guru PMQ

### PSB Tables
- `gelombang_psb` - Gelombang pendaftaran
- `pendaftaran_psb` - Data pendaftar
- `informasi_psb` - Informasi PSB
- `brosur_psb` - Brosur download

### Admin Tables
- `admin_users` - User admin
- `security_logs` - Log aktivitas
- `seo_settings` - SEO per halaman
- `site_settings` - Konfigurasi site

## 🚀 Quick Start

1. Install PostgreSQL
2. Buat database: `CREATE DATABASE portal_alhamid;`
3. Import schema: `psql -U postgres -d portal_alhamid -f schema.sql`
4. Update `.env.local`
5. Run backend: `npm run backend`
6. Run frontend: `npm run dev`

## 📊 Database Diagram

```
┌─────────────────┐
│ profil_pesantren│
│ visi_misi       │
│ pengasuh        │
└─────────────────┘
        │
        ├─── Content
        │    ├── berita
        │    ├── kegiatan
        │    ├── galeri_foto
        │    └── video
        │
        ├─── Education
        │    ├── lembaga_formal
        │    ├── pendidikan_nonformal
        │    ├── guru_diniyah
        │    └── guru_pmq
        │
        ├─── PSB
        │    ├── gelombang_psb
        │    ├── pendaftaran_psb
        │    └── informasi_psb
        │
        └─── Admin
             ├── admin_users
             ├── security_logs
             └── seo_settings
```

## 🔐 Security Notes

⚠️ **IMPORTANT:**
- Jangan commit file `.env.local`
- Gunakan password yang kuat
- Buat user database terpisah untuk production
- Enable SSL untuk koneksi production
- Backup database secara berkala

## 📚 Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [pgAdmin Documentation](https://www.pgadmin.org/docs/)
- [Node.js pg Library](https://node-postgres.com/)
