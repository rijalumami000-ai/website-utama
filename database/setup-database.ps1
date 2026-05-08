# ============================================
# Setup Database PostgreSQL - Portal Al-Hamid
# ============================================

Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   🐘 PostgreSQL Database Setup         ║" -ForegroundColor Cyan
Write-Host "║   Portal Al-Hamid                      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Detect PostgreSQL installation
$pgVersions = @("18", "17", "16", "15", "14")
$pgPath = $null

foreach ($version in $pgVersions) {
    $testPath = "C:\Program Files\PostgreSQL\$version\bin\psql.exe"
    if (Test-Path $testPath) {
        $pgPath = "C:\Program Files\PostgreSQL\$version\bin"
        Write-Host "✅ Found PostgreSQL $version at: $pgPath" -ForegroundColor Green
        break
    }
}

if (-not $pgPath) {
    Write-Host "❌ PostgreSQL not found!" -ForegroundColor Red
    Write-Host "Please install PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    exit 1
}

# Set PostgreSQL bin path
$env:PATH = "$pgPath;$env:PATH"

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Ask for password
Write-Host ""
Write-Host "Please enter your PostgreSQL password:" -ForegroundColor Yellow
Write-Host "(Password yang Anda buat saat install PostgreSQL)" -ForegroundColor Gray
$password = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$plainPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Test connection
Write-Host ""
Write-Host "🔍 Testing connection..." -ForegroundColor Cyan
$env:PGPASSWORD = $plainPassword

$testResult = & "$pgPath\psql.exe" -U postgres -c "SELECT version();" 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Connection failed! Password incorrect." -ForegroundColor Red
    Write-Host "Please check your password and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Connection successful!" -ForegroundColor Green

# Check if database exists
Write-Host ""
Write-Host "🔍 Checking if database 'portal_alhamid' exists..." -ForegroundColor Cyan

$dbCheck = & "$pgPath\psql.exe" -U postgres -lqt 2>&1 | Select-String -Pattern "portal_alhamid"

if ($dbCheck) {
    Write-Host "⚠️  Database 'portal_alhamid' already exists!" -ForegroundColor Yellow
    $response = Read-Host "Do you want to DROP and recreate it? (yes/no)"
    
    if ($response -eq "yes") {
        Write-Host "🗑️  Dropping existing database..." -ForegroundColor Yellow
        & "$pgPath\psql.exe" -U postgres -c "DROP DATABASE portal_alhamid;" 2>&1 | Out-Null
        Write-Host "✅ Database dropped" -ForegroundColor Green
    } else {
        Write-Host "ℹ️  Skipping database creation" -ForegroundColor Cyan
        $skipCreate = $true
    }
}

# Create database
if (-not $skipCreate) {
    Write-Host ""
    Write-Host "📦 Creating database 'portal_alhamid'..." -ForegroundColor Cyan
    
    $createResult = & "$pgPath\psql.exe" -U postgres -c "CREATE DATABASE portal_alhamid;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database created successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to create database" -ForegroundColor Red
        Write-Host $createResult -ForegroundColor Red
        exit 1
    }
}

# Import schema
Write-Host ""
Write-Host "📥 Importing schema..." -ForegroundColor Cyan
Write-Host "This may take a few minutes..." -ForegroundColor Gray

$schemaPath = Join-Path $PSScriptRoot "schema.sql"

if (-not (Test-Path $schemaPath)) {
    Write-Host "❌ Schema file not found: $schemaPath" -ForegroundColor Red
    exit 1
}

$importResult = & "$pgPath\psql.exe" -U postgres -d portal_alhamid -f $schemaPath 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Schema imported successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Schema import completed with warnings" -ForegroundColor Yellow
    Write-Host "Check the output above for details" -ForegroundColor Gray
}

# Count tables
Write-Host ""
Write-Host "🔍 Verifying tables..." -ForegroundColor Cyan

$tableCount = & "$pgPath\psql.exe" -U postgres -d portal_alhamid -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>&1

Write-Host "✅ Total tables created: $($tableCount.Trim())" -ForegroundColor Green

# Update .env.local
Write-Host ""
Write-Host "📝 Updating .env.local..." -ForegroundColor Cyan

$envPath = Join-Path (Split-Path $PSScriptRoot -Parent) ".env.local"
$envExamplePath = Join-Path (Split-Path $PSScriptRoot -Parent) ".env.local.example"

if (-not (Test-Path $envPath)) {
    if (Test-Path $envExamplePath) {
        Copy-Item $envExamplePath $envPath
        Write-Host "✅ Created .env.local from example" -ForegroundColor Green
    } else {
        Write-Host "⚠️  .env.local.example not found" -ForegroundColor Yellow
    }
}

if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    
    # Update DB_MODE
    $envContent = $envContent -replace 'VITE_DB_MODE=.*', 'VITE_DB_MODE=postgres'
    
    # Update password
    $envContent = $envContent -replace 'VITE_DB_PASSWORD=.*', "VITE_DB_PASSWORD=$plainPassword"
    
    Set-Content $envPath $envContent
    Write-Host "✅ .env.local updated" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env.local not found, please create it manually" -ForegroundColor Yellow
}

# Summary
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Database Information:" -ForegroundColor Cyan
Write-Host "  • Host: localhost" -ForegroundColor White
Write-Host "  • Port: 5432" -ForegroundColor White
Write-Host "  • Database: portal_alhamid" -ForegroundColor White
Write-Host "  • User: postgres" -ForegroundColor White
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Install dependencies: npm install" -ForegroundColor White
Write-Host "  2. Run backend: npm run backend" -ForegroundColor White
Write-Host "  3. Run frontend: npm run dev" -ForegroundColor White
Write-Host "  Or run both: npm run dev:all" -ForegroundColor White
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""

# Clear password from memory
$plainPassword = $null
$env:PGPASSWORD = $null
