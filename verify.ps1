# Verification Script - AR Furniture App
# Run this to verify your installation

Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  AR FURNITURE - INSTALLATION CHECK   ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan

$allGood = $true

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found!" -ForegroundColor Red
    $allGood = $false
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found!" -ForegroundColor Red
    $allGood = $false
}

# Check node_modules
Write-Host "`nChecking app dependencies..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "✅ App dependencies installed" -ForegroundColor Green
} else {
    Write-Host "❌ App dependencies missing - Run: npm install" -ForegroundColor Red
    $allGood = $false
}

# Check backend node_modules
Write-Host "Checking backend dependencies..." -ForegroundColor Yellow
if (Test-Path "backend\node_modules") {
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "❌ Backend dependencies missing - Run: cd backend; npm install" -ForegroundColor Red
    $allGood = $false
}

# Check .env file
Write-Host "`nChecking configuration..." -ForegroundColor Yellow
if (Test-Path "backend\.env") {
    Write-Host "✅ Environment file exists" -ForegroundColor Green
    
    # Check if API key is set
    $envContent = Get-Content "backend\.env" -Raw
    if ($envContent -match "MESHY_API_KEY=msy_") {
        Write-Host "✅ Meshy API key configured" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Meshy API key needs to be updated in backend\.env" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  No .env file - Copy backend\.env.example to backend\.env" -ForegroundColor Yellow
}

# Check directories
Write-Host "`nChecking directories..." -ForegroundColor Yellow
$dirs = @("backend\uploads", "backend\models", "assets")
foreach ($dir in $dirs) {
    if (Test-Path $dir) {
        Write-Host "✅ $dir exists" -ForegroundColor Green
    } else {
        Write-Host "❌ $dir missing - Will be created on first run" -ForegroundColor Yellow
    }
}

# Check key files
Write-Host "`nChecking project files..." -ForegroundColor Yellow
$files = @(
    "package.json",
    "App.js",
    "app.json",
    "backend\server.js",
    "backend\package.json",
    "src\screens\HomeScreen.js",
    "src\screens\UploadScreen.js",
    "src\screens\ConversionScreen.js",
    "src\screens\ModelPreviewScreen.js",
    "src\screens\ModelLibraryScreen.js",
    "src\screens\ARVisualizerScreen.js",
    "src\services\api.js"
)

$missingFiles = 0
foreach ($file in $files) {
    if (Test-Path $file) {
        # File exists
    } else {
        Write-Host "❌ Missing: $file" -ForegroundColor Red
        $missingFiles++
        $allGood = $false
    }
}

if ($missingFiles -eq 0) {
    Write-Host "✅ All project files present ($($files.Count) files)" -ForegroundColor Green
} else {
    Write-Host "❌ $missingFiles file(s) missing" -ForegroundColor Red
}

# Test backend server (quick check)
Write-Host "`nChecking if backend can start..." -ForegroundColor Yellow
try {
    $testProcess = Start-Process "node" -ArgumentList "backend\server.js" -PassThru -WindowStyle Hidden
    Start-Sleep -Seconds 2
    
    if (!$testProcess.HasExited) {
        Write-Host "✅ Backend server can start" -ForegroundColor Green
        Stop-Process -Id $testProcess.Id -Force
    } else {
        Write-Host "⚠️  Backend server exited - Check for errors" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Could not test backend" -ForegroundColor Yellow
}

# Summary
Write-Host "`n╔════════════════════════════════════════╗" -ForegroundColor Cyan
if ($allGood) {
    Write-Host "║     ✅ INSTALLATION VERIFIED! ✅      ║" -ForegroundColor Green
    Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan
    Write-Host "🎉 Everything looks good!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "1. Update your Meshy API key in backend\.env" -ForegroundColor White
    Write-Host "2. Run: npm run dev" -ForegroundColor Cyan
    Write-Host "3. Scan QR code with Expo Go app" -ForegroundColor White
} else {
    Write-Host "║      ⚠️  ISSUES DETECTED ⚠️          ║" -ForegroundColor Yellow
    Write-Host "╚════════════════════════════════════════╝`n" -ForegroundColor Cyan
    Write-Host "Please fix the issues above and run this script again." -ForegroundColor Yellow
    Write-Host "`nCommon fixes:" -ForegroundColor Yellow
    Write-Host "- Run: npm install" -ForegroundColor White
    Write-Host "- Run: cd backend; npm install; cd .." -ForegroundColor White
    Write-Host "- Copy: backend\.env.example to backend\.env" -ForegroundColor White
}

Write-Host ""
