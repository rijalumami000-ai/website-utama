# Diagnostic Script - Portal Al-Hamid
# Cek semua komponen sistem

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Portal Al-Hamid - System Diagnostic" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$issues = @()
$warnings = @()

# 1. Check PostgreSQL
Write-Host "[1/8] Checking PostgreSQL..." -ForegroundColor Yellow
$pgPath = $null
$versions = @("18", "17", "16", "15", "14")

foreach ($v in $versions) {
    $testPath = "C:\Program Files\PostgreSQL\$v\bin\psql.exe"
    if (Test-Path $testPath) {
        $pgPath = "C:\Program Files\PostgreSQL\$v\bin"
        Write-Host "  OK - PostgreSQL $v found" -ForegroundColor Green
        break
    }
}

if (-not $pgPath) {
    Write-Host "  ERROR - PostgreSQL not found!" -ForegroundColor Red
    $issues += "PostgreSQL not installed"
} else {
    # Check database
    Write-Host "[2/8] Checking database..." -ForegroundColor Yellow
    
    if (Test-Path ".env.local") {
        $envContent = Get-Content ".env.local" -Raw
        if ($envContent -match 'VITE_DB_PASSWORD=(.+)') {
            $password = $matches[1].Trim()
            if ($password -ne "your_postgres_password_here") {
                $env:PGPASSWORD = $password
                $dbCheck = & "$pgPath\psql.exe" -U postgres -lqt 2>&1 | Select-String -Pattern "portal_alhamid"
                
                if ($dbCheck) {
                    Write-Host "  OK - Database 'portal_alhamid' exists" -ForegroundColor Green
                } else {
                    Write-Host "  ERROR - Database 'portal_alhamid' not found!" -ForegroundColor Red
                    $issues += "Database not created"
                }
            } else {
                Write-Host "  WARNING - Password not configured" -ForegroundColor Yellow
                $warnings += "Password still placeholder"
            }
        }
    }
}

# 3. Check Node.js
Write-Host "[3/8] Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  OK - Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ERROR - Node.js not found!" -ForegroundColor Red
    $issues += "Node.js not installed"
}

# 4. Check npm packages
Write-Host "[4/8] Checking npm packages..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "  OK - node_modules exists" -ForegroundColor Green
} else {
    Write-Host "  ERROR - node_modules not found!" -ForegroundColor Red
    $issues += "Dependencies not installed (run: npm install)"
}

# 5. Check .env.local
Write-Host "[5/8] Checking .env.local..." -ForegroundColor Yellow
if (Test-Path ".env.local") {
    $envContent = Get-Content ".env.local" -Raw
    
    if ($envContent -match 'VITE_DB_MODE=(\w+)') {
        $dbMode = $matches[1]
        Write-Host "  OK - DB Mode: $dbMode" -ForegroundColor Green
        
        if ($dbMode -eq "postgres") {
            Write-Host "  INFO - PostgreSQL mode enabled" -ForegroundColor Cyan
            
            # Check backend requirements
            if ($envContent -match 'VITE_DB_PASSWORD=(.+)') {
                $pass = $matches[1].Trim()
                if ($pass -eq "your_postgres_password_here") {
                    Write-Host "  WARNING - Password not set!" -ForegroundColor Yellow
                    $warnings += "PostgreSQL password not configured"
                }
            }
        } else {
            Write-Host "  INFO - Supabase mode enabled" -ForegroundColor Cyan
        }
    } else {
        Write-Host "  WARNING - VITE_DB_MODE not found" -ForegroundColor Yellow
        $warnings += "DB mode not configured"
    }
} else {
    Write-Host "  ERROR - .env.local not found!" -ForegroundColor Red
    $issues += ".env.local missing"
}

# 6. Check Backend (if postgres mode)
Write-Host "[6/8] Checking Backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3001/api/health" -TimeoutSec 2 -ErrorAction Stop
    if ($response.status -eq "ok") {
        Write-Host "  OK - Backend running and connected" -ForegroundColor Green
    } else {
        Write-Host "  WARNING - Backend running but not connected" -ForegroundColor Yellow
        $warnings += "Backend connection issue"
    }
} catch {
    Write-Host "  INFO - Backend not running (OK if using Supabase mode)" -ForegroundColor Cyan
}

# 7. Check Frontend
Write-Host "[7/8] Checking Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 2 -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "  OK - Frontend running" -ForegroundColor Green
    }
} catch {
    Write-Host "  INFO - Frontend not running" -ForegroundColor Cyan
    $warnings += "Frontend not started (run: npm run dev)"
}

# 8. Check required files
Write-Host "[8/8] Checking required files..." -ForegroundColor Yellow
$requiredFiles = @(
    "package.json",
    "vite.config.js",
    "src/App.jsx",
    "src/lib/dbClient.js",
    "server/index.js",
    "database/schema.sql"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        $missingFiles += $file
    }
}

if ($missingFiles.Count -eq 0) {
    Write-Host "  OK - All required files present" -ForegroundColor Green
} else {
    Write-Host "  ERROR - Missing files:" -ForegroundColor Red
    foreach ($file in $missingFiles) {
        Write-Host "    - $file" -ForegroundColor Red
    }
    $issues += "Missing required files"
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Diagnostic Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($issues.Count -eq 0 -and $warnings.Count -eq 0) {
    Write-Host "STATUS: ALL GOOD!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your system is ready to run." -ForegroundColor Green
    Write-Host ""
    Write-Host "To start the application:" -ForegroundColor Cyan
    Write-Host "  npm run dev:all" -ForegroundColor White
} else {
    if ($issues.Count -gt 0) {
        Write-Host "ISSUES FOUND: $($issues.Count)" -ForegroundColor Red
        Write-Host ""
        foreach ($issue in $issues) {
            Write-Host "  X $issue" -ForegroundColor Red
        }
        Write-Host ""
    }
    
    if ($warnings.Count -gt 0) {
        Write-Host "WARNINGS: $($warnings.Count)" -ForegroundColor Yellow
        Write-Host ""
        foreach ($warning in $warnings) {
            Write-Host "  ! $warning" -ForegroundColor Yellow
        }
        Write-Host ""
    }
    
    Write-Host "RECOMMENDATIONS:" -ForegroundColor Cyan
    Write-Host ""
    
    if ($issues -contains "PostgreSQL not installed") {
        Write-Host "  1. Install PostgreSQL from:" -ForegroundColor White
        Write-Host "     https://www.postgresql.org/download/windows/" -ForegroundColor Gray
    }
    
    if ($issues -contains "Database not created") {
        Write-Host "  2. Run database setup:" -ForegroundColor White
        Write-Host "     powershell -ExecutionPolicy Bypass -File database\setup-simple.ps1" -ForegroundColor Gray
    }
    
    if ($issues -contains "Dependencies not installed (run: npm install)") {
        Write-Host "  3. Install dependencies:" -ForegroundColor White
        Write-Host "     npm install" -ForegroundColor Gray
    }
    
    if ($warnings -contains "PostgreSQL password not configured") {
        Write-Host "  4. Configure password:" -ForegroundColor White
        Write-Host "     powershell -ExecutionPolicy Bypass -File setup-env.ps1" -ForegroundColor Gray
    }
    
    if ($warnings -contains "Frontend not started (run: npm run dev)") {
        Write-Host "  5. Start application:" -ForegroundColor White
        Write-Host "     npm run dev:all" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Cleanup
$env:PGPASSWORD = $null
