# ╔════════════════════════════════════════╗
# ║   AR FURNITURE APP - SETUP SCRIPT     ║
# ╚════════════════════════════════════════╝

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   AR FURNITURE APP - SETUP SCRIPT     ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Check Node.js
Write-Host "📦 Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check npm
Write-Host "`n📦 Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed!" -ForegroundColor Red
    exit 1
}

# Install app dependencies
Write-Host "`n📦 Installing app dependencies..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ App dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install app dependencies!" -ForegroundColor Red
    exit 1
}

# Install backend dependencies
Write-Host "`n📦 Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Backend dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install backend dependencies!" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Set-Location ..

# Create necessary directories
Write-Host "`n📁 Creating necessary directories..." -ForegroundColor Yellow
$directories = @("backend\uploads", "backend\models", "assets")
foreach ($dir in $directories) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "✅ Created directory: $dir" -ForegroundColor Green
    } else {
        Write-Host "✓ Directory already exists: $dir" -ForegroundColor Gray
    }
}

# Create .env file if it doesn't exist
Write-Host "`n🔧 Checking environment configuration..." -ForegroundColor Yellow
if (!(Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "✅ Created .env file from template" -ForegroundColor Green
    Write-Host "⚠️  Please update backend\.env with your Meshy API key!" -ForegroundColor Yellow
} else {
    Write-Host "✓ .env file already exists" -ForegroundColor Gray
}

# Display setup summary
Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         SETUP COMPLETED! 🎉           ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Update your Meshy API key in backend\.env" -ForegroundColor White
Write-Host ""
Write-Host "2. Start the application:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Cyan
Write-Host "   (This will start both backend and Expo app)" -ForegroundColor Gray
Write-Host ""
Write-Host "   OR run them separately:" -ForegroundColor White
Write-Host "   Terminal 1: cd backend; node server.js" -ForegroundColor Cyan
Write-Host "   Terminal 2: expo start" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Open the app:" -ForegroundColor White
Write-Host "   - Install 'Expo Go' on your phone" -ForegroundColor Gray
Write-Host "   - Scan QR code from terminal" -ForegroundColor Gray
Write-Host "   - Grant camera permissions" -ForegroundColor Gray
Write-Host ""
Write-Host "📖 Documentation:" -ForegroundColor Yellow
Write-Host "   - README.md       (Full documentation)" -ForegroundColor Gray
Write-Host "   - QUICKSTART.md   (Quick start guide)" -ForegroundColor Gray
Write-Host ""
Write-Host "🎯 Happy AR Development! 📱✨" -ForegroundColor Green
Write-Host ""
