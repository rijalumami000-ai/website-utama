# PostgreSQL Database Setup - Portal Al-Hamid
# Simple version without special characters

Write-Host "PostgreSQL Database Setup - Portal Al-Hamid" -ForegroundColor Cyan
Write-Host ""

# Find PostgreSQL
$pgPath = $null
$versions = @("18", "17", "16", "15", "14")

foreach ($v in $versions) {
    $testPath = "C:\Program Files\PostgreSQL\$v\bin\psql.exe"
    if (Test-Path $testPath) {
        $pgPath = "C:\Program Files\PostgreSQL\$v\bin"
        Write-Host "Found PostgreSQL $v" -ForegroundColor Green
        break
    }
}

if (-not $pgPath) {
    Write-Host "PostgreSQL not found!" -ForegroundColor Red
    exit 1
}

# Get password
Write-Host ""
Write-Host "Enter PostgreSQL password (user: postgres):" -ForegroundColor Yellow
$securePassword = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
$password = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
$env:PGPASSWORD = $password

# Test connection
Write-Host ""
Write-Host "Testing connection..." -ForegroundColor Cyan
$testCmd = "& '$pgPath\psql.exe' -U postgres -c 'SELECT 1;' 2>&1"
$testResult = Invoke-Expression $testCmd

if ($LASTEXITCODE -ne 0) {
    Write-Host "Connection failed! Check password." -ForegroundColor Red
    exit 1
}

Write-Host "Connection OK!" -ForegroundColor Green

# Check if database exists
Write-Host ""
Write-Host "Checking database..." -ForegroundColor Cyan
$checkCmd = "& '$pgPath\psql.exe' -U postgres -lqt"
$dbList = Invoke-Expression $checkCmd
$dbExists = $dbList | Select-String -Pattern "portal_alhamid"

if ($dbExists) {
    Write-Host "Database 'portal_alhamid' already exists!" -ForegroundColor Yellow
    $drop = Read-Host "Drop and recreate? (yes/no)"
    
    if ($drop -eq "yes") {
        Write-Host "Dropping database..." -ForegroundColor Yellow
        $dropCmd = "& '$pgPath\psql.exe' -U postgres -c 'DROP DATABASE portal_alhamid;'"
        Invoke-Expression $dropCmd | Out-Null
        Write-Host "Database dropped" -ForegroundColor Green
        $dbExists = $false
    }
}

# Create database
if (-not $dbExists) {
    Write-Host ""
    Write-Host "Creating database..." -ForegroundColor Cyan
    $createCmd = "& '$pgPath\psql.exe' -U postgres -c 'CREATE DATABASE portal_alhamid;'"
    Invoke-Expression $createCmd
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Database created!" -ForegroundColor Green
    } else {
        Write-Host "Failed to create database" -ForegroundColor Red
        exit 1
    }
}

# Import schema
Write-Host ""
Write-Host "Importing schema (this may take a minute)..." -ForegroundColor Cyan
$schemaPath = Join-Path $PSScriptRoot "schema.sql"

if (-not (Test-Path $schemaPath)) {
    Write-Host "Schema file not found!" -ForegroundColor Red
    exit 1
}

$importCmd = "& '$pgPath\psql.exe' -U postgres -d portal_alhamid -f '$schemaPath'"
Invoke-Expression $importCmd | Out-Null

if ($LASTEXITCODE -eq 0) {
    Write-Host "Schema imported!" -ForegroundColor Green
} else {
    Write-Host "Schema import completed with warnings" -ForegroundColor Yellow
}

# Count tables
$countCmd = "& '$pgPath\psql.exe' -U postgres -d portal_alhamid -t -c 'SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = ''public'';'"
$tableCount = Invoke-Expression $countCmd

Write-Host "Tables created: $($tableCount.Trim())" -ForegroundColor Green

# Update .env.local
Write-Host ""
Write-Host "Updating .env.local..." -ForegroundColor Cyan
$envPath = Join-Path (Split-Path $PSScriptRoot -Parent) ".env.local"
$envExamplePath = Join-Path (Split-Path $PSScriptRoot -Parent) ".env.local.example"

if (-not (Test-Path $envPath)) {
    if (Test-Path $envExamplePath) {
        Copy-Item $envExamplePath $envPath
        Write-Host "Created .env.local" -ForegroundColor Green
    }
}

if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    $envContent = $envContent -replace 'VITE_DB_MODE=.*', 'VITE_DB_MODE=postgres'
    $envContent = $envContent -replace 'VITE_DB_PASSWORD=.*', "VITE_DB_PASSWORD=$password"
    Set-Content $envPath $envContent -NoNewline
    Write-Host ".env.local updated" -ForegroundColor Green
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Database: portal_alhamid" -ForegroundColor White
Write-Host "Host: localhost:5432" -ForegroundColor White
Write-Host "User: postgres" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. npm install" -ForegroundColor White
Write-Host "  2. npm run dev:all" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Clear password
$password = $null
$env:PGPASSWORD = $null
