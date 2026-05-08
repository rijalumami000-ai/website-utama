# 🚀 Quick Reference - Portal Al-Hamid

**Mode:** PostgreSQL Lokal ✅

---

## ⚡ Quick Start

```bash
# Start everything
npm run dev:all
```

**URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/api/health

---

## 📋 Common Commands

### Development
```bash
npm run dev          # Frontend only
npm run backend      # Backend only
npm run dev:all      # Both (recommended)
npm run build        # Production build
```

### Database
```bash
# Connect
psql -U postgres -d portal_alhamid

# Backup
pg_dump -U postgres portal_alhamid > backup.sql

# Restore
psql -U postgres -d portal_alhamid < backup.sql

# List tables
psql -U postgres -d portal_alhamid -c "\dt"
```

### Diagnostic
```bash
# Check system
powershell -ExecutionPolicy Bypass -File diagnose.ps1

# Check backend
curl http://localhost:3001/api/health

# Check database
psql -U postgres -d portal_alhamid -c "SELECT NOW();"
```

---

## 🔧 Configuration

### Environment (.env.local)
```env
VITE_DB_MODE=postgres
VITE_DB_HOST=localhost
VITE_DB_PORT=5432
VITE_DB_NAME=portal_alhamid
VITE_DB_USER=postgres
VITE_DB_PASSWORD=your_password
```

### Change Password
```bash
powershell -ExecutionPolicy Bypass -File setup-env.ps1
```

---

## 📊 Database Info

**Name:** portal_alhamid  
**Tables:** 40+  
**Location:** localhost:5432  
**User:** postgres

### Key Tables
- `berita` - Artikel
- `kegiatan` - Kegiatan
- `galeri_foto` - Galeri
- `pendaftaran_psb` - PSB
- `admin_users` - Admin

---

## 🐛 Troubleshooting

### Backend Not Running
```bash
npm run backend
```

### Frontend Error
```bash
# Check .env.local
cat .env.local | grep VITE_DB_MODE

# Should be: VITE_DB_MODE=postgres
```

### Database Error
```bash
# Test connection
psql -U postgres -d portal_alhamid -c "SELECT 1;"

# Check password in .env.local
```

### Blank Page
```
1. Open DevTools (F12)
2. Check Console for errors
3. Check Network tab
4. Verify backend is running
```

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| `POSTGRESQL_MODE_ACTIVE.md` | Current status |
| `QUICK_REFERENCE.md` | This file |
| `README_SETUP.md` | Setup guide |
| `TROUBLESHOOTING.md` | Problem solving |
| `MIGRATION_GUIDE.md` | Migration guide |

---

## 🎯 Status Check

```bash
# Run diagnostic
powershell -ExecutionPolicy Bypass -File diagnose.ps1
```

**Expected:**
- ✅ PostgreSQL installed
- ✅ Database exists
- ✅ Backend running
- ✅ Frontend running
- ✅ All systems operational

---

## 💡 Tips

1. **Always run backend first** before frontend
2. **Use `npm run dev:all`** for convenience
3. **Backup database regularly**
4. **Check logs** if something goes wrong
5. **Use diagnostic script** for quick check

---

**Need Help?** Check `TROUBLESHOOTING.md`
