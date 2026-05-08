-- Additional Tables yang Missing
-- Jalankan jika ada table yang belum dibuat

-- Branding Settings
CREATE TABLE IF NOT EXISTS branding_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_name VARCHAR(255),
    brand_logo TEXT,
    brand_favicon TEXT,
    sharing_title VARCHAR(255),
    sharing_description TEXT,
    sharing_image_url TEXT,
    primary_color VARCHAR(50),
    secondary_color VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default branding
INSERT INTO branding_settings (brand_name, sharing_title, sharing_description) 
VALUES ('Pondok Pesantren Al-Hamid', 'Pondok Pesantren Al-Hamid', 'Membentuk Generasi Qurani')
ON CONFLICT DO NOTHING;

-- Pendidikan Nonformal
CREATE TABLE IF NOT EXISTS pendidikan_nonformal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama VARCHAR(255) NOT NULL,
    jenis VARCHAR(50) NOT NULL,
    deskripsi TEXT,
    program TEXT,
    jadwal TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pengasuh
CREATE TABLE IF NOT EXISTS pengasuh (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Prestasi
CREATE TABLE IF NOT EXISTS prestasi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    judul VARCHAR(255) NOT NULL,
    deskripsi TEXT,
    kategori VARCHAR(100),
    tingkat VARCHAR(50),
    tahun INTEGER,
    gambar_url TEXT,
    urutan INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Profil Pesantren
CREATE TABLE IF NOT EXISTS profil_pesantren (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Security Logs
CREATE TABLE IF NOT EXISTS security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    ip_address VARCHAR(50),
    user_agent TEXT,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SEO Settings
CREATE TABLE IF NOT EXISTS seo_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    type VARCHAR(50) DEFAULT 'text',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Testimonial
CREATE TABLE IF NOT EXISTS testimonial (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama VARCHAR(255) NOT NULL,
    sebagai VARCHAR(100),
    foto_url TEXT,
    testimonial TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    is_published BOOLEAN DEFAULT false,
    urutan INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Video
CREATE TABLE IF NOT EXISTS video (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Visi Misi
CREATE TABLE IF NOT EXISTS visi_misi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visi TEXT NOT NULL,
    misi TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default site settings
INSERT INTO site_settings (key, value, type, description) VALUES
('site_name', 'Pondok Pesantren Al-Hamid', 'text', 'Nama website'),
('site_tagline', 'Membentuk Generasi Qurani', 'text', 'Tagline website'),
('contact_email', 'info@alhamid.com', 'text', 'Email kontak'),
('contact_phone', '0812-3456-7890', 'text', 'Nomor telepon'),
('maintenance_mode', 'false', 'boolean', 'Mode maintenance')
ON CONFLICT (key) DO NOTHING;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_security_logs_user ON security_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_created ON security_logs(created_at DESC);

-- Triggers untuk updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
DO $$
DECLARE
    t text;
    tables text[] := ARRAY[
        'branding_settings', 'pendidikan_nonformal', 'pengasuh', 
        'prestasi', 'profil_pesantren', 'seo_settings', 
        'site_settings', 'testimonial', 'video', 'visi_misi'
    ];
BEGIN
    FOREACH t IN ARRAY tables
    LOOP
        EXECUTE format('
            DROP TRIGGER IF EXISTS update_%I_updated_at ON %I;
            CREATE TRIGGER update_%I_updated_at 
            BEFORE UPDATE ON %I 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t, t, t);
    END LOOP;
END;
$$ language 'plpgsql';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Additional tables created successfully!';
END $$;
