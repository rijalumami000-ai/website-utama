-- ============================================
-- Portal Al-Hamid Database Schema
-- PostgreSQL 16+
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES: Profil & Identitas Pesantren
-- ============================================

-- Profil Pesantren
CREATE TABLE IF NOT EXISTS profil_pesantren (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_pesantren VARCHAR(255) NOT NULL,
    alamat TEXT,
    telepon VARCHAR(50),
    email VARCHAR(100),
    website VARCHAR(255),
    deskripsi TEXT,
    sejarah TEXT,
    logo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visi & Misi
CREATE TABLE IF NOT EXISTS visi_misi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visi TEXT NOT NULL,
    misi TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pengasuh
CREATE TABLE IF NOT EXISTS pengasuh (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    gelar VARCHAR(100),
    jabatan VARCHAR(100),
    foto_url TEXT,
    biografi TEXT,
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Konten & Media
-- ============================================

-- Kategori Berita
CREATE TABLE IF NOT EXISTS kategori_berita (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    deskripsi TEXT,
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Berita
CREATE TABLE IF NOT EXISTS berita (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kategori_id UUID REFERENCES kategori_berita(id) ON DELETE SET NULL,
    judul VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    konten TEXT NOT NULL,
    excerpt TEXT,
    gambar_url TEXT,
    penulis VARCHAR(100),
    tanggal_publish DATE DEFAULT CURRENT_DATE,
    views INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    tags TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kegiatan
CREATE TABLE IF NOT EXISTS kegiatan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    deskripsi TEXT NOT NULL,
    gambar_url TEXT,
    tanggal_mulai DATE,
    tanggal_selesai DATE,
    lokasi VARCHAR(255),
    is_published BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kategori Galeri
CREATE TABLE IF NOT EXISTS kategori_galeri (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    deskripsi TEXT,
    thumbnail_url TEXT,
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Galeri Foto
CREATE TABLE IF NOT EXISTS galeri_foto (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kategori_id UUID REFERENCES kategori_galeri(id) ON DELETE CASCADE,
    judul VARCHAR(255),
    deskripsi TEXT,
    foto_url TEXT NOT NULL,
    urutan INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Video
CREATE TABLE IF NOT EXISTS video (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    youtube_url TEXT NOT NULL,
    thumbnail_url TEXT,
    durasi VARCHAR(20),
    views INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Lembaga & Pendidikan
-- ============================================

-- Lembaga Formal (MTs, MA, MAI)
CREATE TABLE IF NOT EXISTS lembaga_formal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    jenis VARCHAR(50) NOT NULL, -- 'MTs', 'MA', 'MAI'
    deskripsi TEXT,
    visi TEXT,
    misi TEXT,
    kurikulum TEXT,
    fasilitas TEXT,
    logo_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pendidikan Nonformal (Diniyah, Murottal)
CREATE TABLE IF NOT EXISTS pendidikan_nonformal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    jenis VARCHAR(50) NOT NULL, -- 'Diniyah', 'Murottal', 'PMQ'
    deskripsi TEXT,
    program TEXT,
    jadwal TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Guru Diniyah
CREATE TABLE IF NOT EXISTS guru_diniyah (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    gelar VARCHAR(100),
    mata_pelajaran VARCHAR(255),
    foto_url TEXT,
    pendidikan TEXT,
    pengalaman TEXT,
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Guru PMQ
CREATE TABLE IF NOT EXISTS guru_pmq (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    gelar VARCHAR(100),
    spesialisasi VARCHAR(255),
    foto_url TEXT,
    pendidikan TEXT,
    pengalaman TEXT,
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Fasilitas & Prestasi
-- ============================================

-- Fasilitas
CREATE TABLE IF NOT EXISTS fasilitas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    gambar_url TEXT,
    kategori VARCHAR(100),
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Prestasi
CREATE TABLE IF NOT EXISTS prestasi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    kategori VARCHAR(100), -- 'Akademik', 'Non-Akademik', 'Olahraga', dll
    tingkat VARCHAR(50), -- 'Lokal', 'Nasional', 'Internasional'
    tahun INTEGER,
    gambar_url TEXT,
    urutan INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Alumni & Testimonial
-- ============================================

-- Alumni
CREATE TABLE IF NOT EXISTS alumni (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    angkatan INTEGER,
    foto_url TEXT,
    pekerjaan VARCHAR(255),
    instansi VARCHAR(255),
    prestasi TEXT,
    kontak VARCHAR(100),
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Testimonial
CREATE TABLE IF NOT EXISTS testimonial (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    sebagai VARCHAR(100), -- 'Santri', 'Alumni', 'Wali Santri'
    foto_url TEXT,
    testimonial TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    is_published BOOLEAN DEFAULT false,
    urutan INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: PSB (Penerimaan Santri Baru)
-- ============================================

-- Gelombang PSB
CREATE TABLE IF NOT EXISTS gelombang_psb (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(100) NOT NULL,
    tahun_ajaran VARCHAR(20) NOT NULL,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    kuota INTEGER,
    biaya_pendaftaran DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pendaftaran PSB
CREATE TABLE IF NOT EXISTS pendaftaran_psb (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    gelombang_id UUID REFERENCES gelombang_psb(id) ON DELETE SET NULL,
    nomor_pendaftaran VARCHAR(50) UNIQUE NOT NULL,
    
    -- Data Santri
    nama_lengkap VARCHAR(255) NOT NULL,
    nama_panggilan VARCHAR(100),
    jenis_kelamin VARCHAR(20) NOT NULL,
    tempat_lahir VARCHAR(100),
    tanggal_lahir DATE,
    nik VARCHAR(20),
    alamat TEXT,
    desa VARCHAR(100),
    kecamatan VARCHAR(100),
    kabupaten VARCHAR(100),
    provinsi VARCHAR(100),
    kode_pos VARCHAR(10),
    no_hp VARCHAR(20),
    email VARCHAR(100),
    
    -- Data Orang Tua
    nama_ayah VARCHAR(255),
    pekerjaan_ayah VARCHAR(100),
    no_hp_ayah VARCHAR(20),
    nama_ibu VARCHAR(255),
    pekerjaan_ibu VARCHAR(100),
    no_hp_ibu VARCHAR(20),
    
    -- Data Pendidikan
    asal_sekolah VARCHAR(255),
    tahun_lulus INTEGER,
    
    -- Pilihan Program
    program_pilihan VARCHAR(100), -- 'MTs', 'MA', 'MAI'
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'diterima', 'ditolak', 'verifikasi'
    catatan TEXT,
    
    -- Metadata
    is_offline BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Informasi PSB
CREATE TABLE IF NOT EXISTS informasi_psb (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    konten TEXT NOT NULL,
    jenis VARCHAR(50), -- 'pengumuman', 'persyaratan', 'jadwal'
    urutan INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Brosur PSB
CREATE TABLE IF NOT EXISTS brosur_psb (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    ukuran_file VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Kontak & Interaksi
-- ============================================

-- Kontak Sosial Media
CREATE TABLE IF NOT EXISTS kontak_sosial (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(50) NOT NULL, -- 'facebook', 'instagram', 'youtube', 'whatsapp', dll
    username VARCHAR(100),
    url TEXT NOT NULL,
    icon VARCHAR(50),
    urutan INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kotak Saran
CREATE TABLE IF NOT EXISTS kotak_saran (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    no_hp VARCHAR(20),
    subjek VARCHAR(255),
    pesan TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'baru', -- 'baru', 'dibaca', 'ditanggapi'
    tanggapan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: Admin & Security
-- ============================================

-- Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nama_lengkap VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin', -- 'superadmin', 'admin', 'psb_admin'
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Security Logs
CREATE TABLE IF NOT EXISTS security_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    ip_address VARCHAR(50),
    user_agent TEXT,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLES: SEO & Settings
-- ============================================

-- SEO Settings
CREATE TABLE IF NOT EXISTS seo_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    page_path VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255),
    description TEXT,
    keywords TEXT,
    og_image TEXT,
    canonical_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Site Settings
CREATE TABLE IF NOT EXISTS site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    type VARCHAR(50) DEFAULT 'text', -- 'text', 'number', 'boolean', 'json'
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES untuk Performance
-- ============================================

-- Berita
CREATE INDEX idx_berita_kategori ON berita(kategori_id);
CREATE INDEX idx_berita_slug ON berita(slug);
CREATE INDEX idx_berita_published ON berita(is_published, tanggal_publish DESC);

-- Kegiatan
CREATE INDEX idx_kegiatan_slug ON kegiatan(slug);
CREATE INDEX idx_kegiatan_published ON kegiatan(is_published, tanggal_mulai DESC);

-- Galeri
CREATE INDEX idx_galeri_kategori ON galeri_foto(kategori_id);

-- PSB
CREATE INDEX idx_pendaftaran_nomor ON pendaftaran_psb(nomor_pendaftaran);
CREATE INDEX idx_pendaftaran_gelombang ON pendaftaran_psb(gelombang_id);
CREATE INDEX idx_pendaftaran_status ON pendaftaran_psb(status);

-- Admin
CREATE INDEX idx_admin_username ON admin_users(username);
CREATE INDEX idx_admin_email ON admin_users(email);

-- Security Logs
CREATE INDEX idx_security_logs_user ON security_logs(user_id);
CREATE INDEX idx_security_logs_created ON security_logs(created_at DESC);

-- ============================================
-- TRIGGERS untuk Updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger ke semua tabel yang punya updated_at
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at 
            BEFORE UPDATE ON %I 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t);
    END LOOP;
END;
$$ language 'plpgsql';

-- ============================================
-- SAMPLE DATA (Optional)
-- ============================================

-- Insert default site settings
INSERT INTO site_settings (key, value, type, description) VALUES
('site_name', 'Pondok Pesantren Al-Hamid', 'text', 'Nama website'),
('site_tagline', 'Membentuk Generasi Qurani', 'text', 'Tagline website'),
('contact_email', 'info@alhamid.com', 'text', 'Email kontak'),
('contact_phone', '0812-3456-7890', 'text', 'Nomor telepon'),
('maintenance_mode', 'false', 'boolean', 'Mode maintenance')
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- VIEWS untuk Reporting
-- ============================================

-- View: Statistik PSB per Gelombang
CREATE OR REPLACE VIEW v_statistik_psb AS
SELECT 
    g.id as gelombang_id,
    g.nama as gelombang_nama,
    g.tahun_ajaran,
    COUNT(p.id) as total_pendaftar,
    COUNT(CASE WHEN p.status = 'diterima' THEN 1 END) as total_diterima,
    COUNT(CASE WHEN p.status = 'pending' THEN 1 END) as total_pending,
    COUNT(CASE WHEN p.status = 'ditolak' THEN 1 END) as total_ditolak,
    COUNT(CASE WHEN p.is_offline = true THEN 1 END) as total_offline
FROM gelombang_psb g
LEFT JOIN pendaftaran_psb p ON g.id = p.gelombang_id
GROUP BY g.id, g.nama, g.tahun_ajaran;

-- View: Berita Populer
CREATE OR REPLACE VIEW v_berita_populer AS
SELECT 
    b.id,
    b.judul,
    b.slug,
    b.views,
    b.tanggal_publish,
    k.nama as kategori_nama
FROM berita b
LEFT JOIN kategori_berita k ON b.kategori_id = k.id
WHERE b.is_published = true
ORDER BY b.views DESC
LIMIT 10;

COMMENT ON DATABASE portal_alhamid IS 'Database untuk Portal Pondok Pesantren Al-Hamid';
