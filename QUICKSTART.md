# AR Furniture App - Quick Start Guide

## 🚀 Quick Setup (5 Minutes)

### Step 1: Install Dependencies

```powershell
# Install app dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### Step 2: Start the Application

**Option A - Easy Way (One Command):**
```powershell
npm run dev
```

**Option B - Separate Terminals:**

Terminal 1 - Backend:
```powershell
cd backend
node server.js
```

Terminal 2 - App:
```powershell
expo start
```

### Step 3: Open the App

1. **On Phone (Recommended for AR):**
   - Install "Expo Go" from App Store/Play Store
   - Scan QR code from terminal
   - Grant camera permissions

2. **On Simulator:**
   - Press `i` for iOS simulator (Mac only)
   - Press `a` for Android emulator
   - Note: AR features limited on simulators

## 📸 How to Use

### Create Your First 3D Model:

1. **Upload Photo**
   - Tap "Create" tab
   - Take photo or choose from gallery
   - Tap "Convert to 3D"

2. **Wait for Conversion** (2-5 minutes)
   - Watch progress bar
   - AI converts photo to 3D model

3. **Preview & Save**
   - View 3D model preview
   - Enter name (e.g., "Red Chair")
   - Tap "Save to Library"

4. **View in AR**
   - Go to "AR View" tab
   - Select your model
   - Point camera at floor/surface
   - Use controls to position furniture

## 🎮 AR Controls

- **Position**: ⬆️⬇️ Move forward/backward
- **Rotate**: ⬅️➡️ Rotate left/right
- **Scale**: ➕➖ Make bigger/smaller
- **Reset**: 🔄 Return to default

## 🔧 Troubleshooting

### "Cannot connect to server"
```powershell
# Make sure backend is running:
cd backend
node server.js

# You should see:
# ✅ Server running on: http://localhost:3000
```

### "Camera permission denied"
- Go to phone Settings → Apps → Expo Go → Permissions
- Enable Camera permission

### "Model not loading"
- Check internet connection
- Ensure backend server is running
- Wait for conversion to complete (can take 2-5 minutes)

### On Android: "Network request failed"
Update API URL in `src/services/api.js`:
```javascript
// Find your computer's IP address:
// Windows: ipconfig
// Mac/Linux: ifconfig

const API_BASE_URL = 'http://YOUR_IP:3000/api';
// Example: 'http://192.168.1.100:3000/api'
```

## 📱 System Requirements

### For Development:
- Node.js 14+
- Windows/Mac/Linux
- 2GB RAM minimum

### For AR Features:
- **iOS**: iPhone 6S or newer (ARKit)
- **Android**: ARCore-compatible device
- Camera permission required

## 💡 Tips for Best Results

### Photo Quality:
✅ Good lighting
✅ Clear, focused images
✅ Plain background
✅ Full view of furniture

❌ Blurry photos
❌ Dark images
❌ Cluttered background

### AR Placement:
- Point camera at flat surface
- Good room lighting helps
- Move phone slowly for tracking
- Reset if model placement is off

## 📞 Need Help?

Common issues and solutions:

**Issue**: App won't start
**Solution**: Run `npm install` then `npm start`

**Issue**: AR not working
**Solution**: Use physical device (not simulator)

**Issue**: Conversion fails
**Solution**: Check image quality, try different photo

**Issue**: Can't see model in AR
**Solution**: Tap reset button, ensure good lighting

## 🎯 Next Steps

1. ✅ Create your first 3D model
2. ✅ Save to library
3. ✅ Test AR visualization
4. ✅ Try different furniture items
5. ✅ Share AR screenshots

## 🔗 Resources

- **Meshy AI**: https://www.meshy.ai/ (Get API key)
- **Expo Docs**: https://docs.expo.dev/
- **Issues**: Check README.md for detailed troubleshooting

---

**Happy AR Visualizing!** 🎨📱✨

Need more help? Check the full README.md for detailed documentation.
