# Setup Environment Variables
Write-Host "Setup Environment Variables - Portal Al-Hamid" -ForegroundColor Cyan
Write-Host ""

$envPath = ".env.local"

if (-not (Test-Path $envPath)) {
    Write-Host "File .env.local not found!" -ForegroundColor Red
    exit 1
}

Write-Host "Current .env.local configuration:" -ForegroundColor Yellow
Get-Content $envPath | Select-String -Pattern "VITE_DB"
Write-Host ""

Write-Host "Enter your PostgreSQL password:" -ForegroundColor Yellow
Write-Host "(Password yang Anda gunakan saat setup database)" -ForegroundColor Gray
$securePassword = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
$password = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Update .env.local
$envContent = Get-Content $envPath -Raw
$envContent = $envContent -replace 'VITE_DB_PASSWORD=.*', "VITE_DB_PASSWORD=$password"
Set-Content $envPath $envContent -NoNewline

Write-Host ""
Write-Host "Password updated in .env.local!" -ForegroundColor Green
Write-Host ""
Write-Host "Please restart the backend server:" -ForegroundColor Cyan
Write-Host "  1. Stop current backend (Ctrl+C)" -ForegroundColor White
Write-Host "  2. Run: npm run backend" -ForegroundColor White
Write-Host ""

# Clear password
$password = $null
