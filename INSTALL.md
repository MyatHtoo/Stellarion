# 🚀 AR FURNITURE VISUALIZER - COMPLETE INSTALLATION GUIDE

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the App](#running-the-app)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

---

## 🛠️ Prerequisites

### Required Software

1. **Node.js** (v14 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

3. **Expo CLI** (will be installed automatically)
   - Or install globally: `npm install -g expo-cli`

### For iOS Development (Mac only)
- Xcode 12+ from Mac App Store
- iOS Simulator
- CocoaPods: `sudo gem install cocoapods`

### For Android Development
- Android Studio
- Android SDK
- Android Emulator (API 29+)

### For Physical Device Testing (Recommended)
- **iOS**: iPhone 6S or newer (for ARKit)
- **Android**: ARCore-compatible device
- **Expo Go** app from App Store/Play Store

### Meshy AI Account
1. Sign up at https://www.meshy.ai/
2. Get your API key from dashboard
3. Keep it ready for configuration step

---

## 📦 Installation

### Option 1: Automated Setup (Recommended)

```powershell
# Run the setup script
.\setup.ps1
```

This will:
- ✅ Check Node.js installation
- ✅ Install all dependencies
- ✅ Create necessary directories
- ✅ Set up environment files

### Option 2: Manual Setup

#### Step 1: Install App Dependencies

```powershell
# Navigate to project directory
cd d:\AR_Application

# Install dependencies
npm install
```

#### Step 2: Install Backend Dependencies

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Return to root
cd ..
```

#### Step 3: Create Directories

```powershell
# Create upload and model directories
New-Item -ItemType Directory -Path "backend\uploads" -Force
New-Item -ItemType Directory -Path "backend\models" -Force
New-Item -ItemType Directory -Path "assets" -Force
```

---

## ⚙️ Configuration

### 1. Backend Configuration

Create `.env` file in `backend` directory:

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend\.env` with your Meshy API key:

```env
# Meshy AI API Configuration
MESHY_API_KEY=your_meshy_api_key_here

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Important**: Replace `your_meshy_api_key_here` with your actual API key from Meshy AI.

### 2. App Configuration

The app is pre-configured, but you can customize:

**File**: `src/services/api.js`
```javascript
// Change API base URL if needed
const API_BASE_URL = 'http://localhost:3000/api';

// For physical device testing, use your computer's IP:
// const API_BASE_URL = 'http://192.168.1.100:3000/api';
```

**To find your IP address:**
```powershell
# Windows
ipconfig

# Look for "IPv4 Address" under your active network adapter
```

---

## 🎮 Running the App

### Quick Start (Both Backend + App)

```powershell
# From project root
npm run dev
```

This runs both the backend server and Expo app simultaneously.

### Separate Terminals (Alternative)

**Terminal 1 - Backend Server:**
```powershell
cd backend
node server.js

# You should see:
# ✅ Server running on: http://localhost:3000
```

**Terminal 2 - Expo App:**
```powershell
# From project root
npm start

# Or
expo start
```

### Opening the App

After running Expo, you'll see a QR code in the terminal.

#### On Physical Device (Recommended for AR):

1. **Install Expo Go:**
   - iOS: App Store → Search "Expo Go"
   - Android: Play Store → Search "Expo Go"

2. **Scan QR Code:**
   - iOS: Open Camera app → Point at QR code
   - Android: Open Expo Go → Tap "Scan QR Code"

3. **Grant Permissions:**
   - Allow camera access
   - Allow photo library access

#### On Simulator/Emulator:

```powershell
# iOS Simulator (Mac only)
Press 'i' in Expo terminal

# Android Emulator
Press 'a' in Expo terminal
```

**Note**: AR features are limited on simulators. Use physical device for full functionality.

---

## 🧪 Testing

### 1. Test Backend Server

```powershell
# In a new terminal
curl http://localhost:3000/api/saved-models

# Should return: {"success":true,"models":[]}
```

### 2. Test App Flow

1. **Upload Screen**
   - Take/select a photo
   - Should upload successfully

2. **Conversion Screen**
   - Watch progress bar
   - Should complete in 2-5 minutes

3. **Preview Screen**
   - 3D model should rotate
   - Enter name and save

4. **Library Screen**
   - Should show saved model
   - Click to view in AR

5. **AR Screen**
   - Camera should open
   - 3D model should appear
   - Controls should work

### 3. Test Checklist

- [ ] Backend starts without errors
- [ ] Expo app loads
- [ ] Can take/select photos
- [ ] Images upload to backend
- [ ] Conversion starts and tracks progress
- [ ] 3D model preview works
- [ ] Can name and save models
- [ ] Library shows saved models
- [ ] AR mode opens camera
- [ ] Can see 3D model in AR
- [ ] Position/rotation/scale controls work
- [ ] Can delete models

---

## 🐛 Troubleshooting

### Backend Issues

#### "Cannot find module 'express'"
```powershell
cd backend
npm install
```

#### "Port 3000 already in use"
```powershell
# Find and kill the process
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Or change port in backend\server.js
const PORT = 3001;  # Use different port
```

#### "Meshy API error"
- Check API key in `backend\.env`
- Verify account has credits at https://www.meshy.ai/
- Check internet connection

### App Issues

#### "Metro bundler failed to start"
```powershell
# Clear cache and restart
expo start -c
```

#### "Unable to resolve module"
```powershell
# Clear cache and reinstall
rm -r node_modules
npm install
expo start -c
```

#### "Network request failed"
**For Physical Device:**

1. Find your computer's IP address:
```powershell
ipconfig
# Look for IPv4 Address (e.g., 192.168.1.100)
```

2. Update API URL in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://192.168.1.100:3000/api';
```

3. Ensure:
   - Phone and computer on same WiFi network
   - Firewall allows port 3000
   - Backend server is running

**Test connection:**
```powershell
# From your phone's browser, visit:
http://YOUR_IP:3000/api/saved-models
```

### Camera/AR Issues

#### "Camera permission denied"
- iOS: Settings → Privacy → Camera → Expo Go → Enable
- Android: Settings → Apps → Expo Go → Permissions → Camera → Allow

#### "AR not working"
- AR requires physical device (not simulator)
- Ensure device supports ARKit (iOS) or ARCore (Android)
- Check device compatibility:
  - iOS: iPhone 6S or newer
  - Android: https://developers.google.com/ar/devices

### Model Issues

#### "Model not loading in AR"
- Ensure model saved successfully
- Check backend `/models` directory has .glb file
- Verify model URL is accessible
- Check console for errors

#### "Conversion taking too long"
- Normal time: 2-5 minutes
- Check Meshy API status
- Verify image quality (not too large)
- Check internet connection

### Performance Issues

#### "App is slow/laggy"
- Close other apps
- Restart Expo
- Clear app cache
- Check device storage

#### "3D rendering is slow"
- Reduce model polycount in conversion
- Ensure good lighting in AR
- Close background apps
- Use newer device

---

## 📱 Device Requirements

### Minimum Requirements
- iOS 11+ (iPhone 6S or newer)
- Android 7.0+ with ARCore support
- 2GB RAM
- Camera with autofocus
- 500MB free storage

### Recommended
- iOS 14+ (iPhone 11 or newer)
- Android 10+ flagship device
- 4GB+ RAM
- Good camera quality
- 2GB free storage

---

## 🎯 Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Configure Meshy API key
3. ✅ Run backend: `cd backend; node server.js`
4. ✅ Run app: `expo start`
5. ✅ Test on device with Expo Go
6. ✅ Create first 3D model
7. ✅ View in AR

## 📚 Additional Resources

- **Full Documentation**: README.md
- **Quick Start Guide**: QUICKSTART.md
- **Development Notes**: DEVELOPMENT.md
- **Expo Documentation**: https://docs.expo.dev/
- **Meshy AI Docs**: https://docs.meshy.ai/
- **Three.js Docs**: https://threejs.org/docs/

---

## 🆘 Getting Help

### Check Logs

**Backend Logs:**
```powershell
# In backend terminal, you'll see:
# - Upload confirmations
# - API requests
# - Errors with details
```

**App Logs:**
```powershell
# In Expo terminal, look for:
# - JavaScript errors
# - Network errors
# - Component warnings
```

### Common Error Solutions

| Error | Solution |
|-------|----------|
| EADDRINUSE | Port in use, kill process or change port |
| Module not found | Run `npm install` |
| Network request failed | Check API URL matches your IP |
| Camera not authorized | Grant permissions in device settings |
| Conversion failed | Check API key and credits |

### Still Need Help?

1. Check all files are created correctly
2. Verify all dependencies installed
3. Ensure backend is running
4. Check console for errors
5. Review QUICKSTART.md
6. Check DEVELOPMENT.md for technical details

---

**Ready to build amazing AR experiences!** 🎨📱✨

Good luck with your AR furniture visualization app!
