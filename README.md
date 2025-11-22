# AR Furniture Visualizer App

A professional React Native AR application that converts furniture photos into 3D models using Meshy AI and allows users to visualize them in their space using augmented reality.

## 🌟 Features

### 📸 Photo to 3D Conversion
- Upload photos from camera or gallery
- AI-powered conversion using Meshy API (Meshy-4 model)
- Real-time conversion progress tracking
- High-quality 30K polygon models with PBR materials

### 👁️ 3D Model Preview
- Interactive 3D model viewer
- Auto-rotating preview
- Name and save models to library
- Thumbnail generation

### 📚 Model Library
- Browse all saved 3D models
- Grid view with thumbnails
- Delete and manage models
- Cloud storage integration

### 🎯 AR Visualization
- Place furniture in real space using AR
- Camera-based AR using ARKit/ARCore
- Interactive controls:
  - Position adjustment (forward/backward)
  - Rotation (left/right)
  - Scale (zoom in/out)
  - Reset to default position
- Real-time rendering with Three.js
- Realistic lighting and shadows

## 🛠️ Tech Stack

### Frontend (React Native)
- **Expo** - React Native framework
- **React Navigation** - Navigation system
- **Expo Camera** - Camera and AR capabilities
- **Expo GL** - WebGL rendering
- **Three.js** - 3D graphics library
- **Expo Three** - Three.js integration for React Native
- **Axios** - HTTP client

### Backend (Node.js)
- **Express** - Web framework
- **Meshy AI API** - Image to 3D conversion
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
AR_Application/
├── backend/
│   ├── server.js              # Express API server
│   ├── package.json           # Backend dependencies
│   ├── uploads/               # Uploaded images
│   └── models/                # Saved 3D models
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js          # Welcome & features
│   │   ├── UploadScreen.js        # Photo upload
│   │   ├── ConversionScreen.js    # AI conversion progress
│   │   ├── ModelPreviewScreen.js  # 3D preview & save
│   │   ├── ModelLibraryScreen.js  # Saved models list
│   │   └── ARVisualizerScreen.js  # AR visualization
│   └── services/
│       └── api.js             # API service layer
├── App.js                     # Main app component
├── app.json                   # Expo configuration
├── package.json               # App dependencies
└── babel.config.js            # Babel configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Emulator
- Physical device for AR testing (recommended)

### Installation

1. **Install dependencies:**

```powershell
# Install app dependencies
npm install

# Install backend dependencies
cd backend; npm install; cd ..
```

2. **Configure Meshy API:**

Edit `backend/server.js` and add your Meshy API key:
```javascript
const MESHY_API_KEY = 'your_meshy_api_key_here';
```

Get your API key from: https://www.meshy.ai/

### Running the Application

#### Option 1: Run Both (Recommended)

```powershell
npm run dev
```

This runs both the backend server and Expo app concurrently.

#### Option 2: Run Separately

**Terminal 1 - Backend Server:**
```powershell
npm run server
# or
cd backend; node server.js
```

**Terminal 2 - Expo App:**
```powershell
npm start
# or
expo start
```

### Testing on Devices

#### iOS (Requires Mac)
```powershell
npm run ios
```

#### Android
```powershell
npm run android
```

#### Physical Device (Best for AR)
1. Install **Expo Go** app from App Store/Play Store
2. Scan QR code from Expo DevTools
3. AR features work best on physical devices

## 📱 Usage Workflow

### 1️⃣ Upload Photo
- Take a photo with camera or choose from gallery
- Ensure good lighting and clear furniture image
- Click "Convert to 3D"

### 2️⃣ AI Conversion
- Watch real-time conversion progress
- AI analyzes image and creates 3D model
- Process takes 2-5 minutes

### 3️⃣ Preview & Save
- View 3D model with auto-rotation
- Name your model
- Click "Save to Library"

### 4️⃣ AR Visualization
- Go to "AR View" tab
- Select a model from your library
- Use camera to see furniture in your space
- Adjust position, rotation, and scale
- Capture screenshots

## 🎨 Screenshots Features

- **Home Screen**: Feature overview and navigation
- **Upload Screen**: Camera/gallery photo selection
- **Conversion Screen**: Progress tracking with animations
- **Preview Screen**: Interactive 3D model viewer
- **Library Screen**: Grid view of all saved models
- **AR Screen**: Live camera AR visualization

## 🔧 Configuration

### Expo Configuration (`app.json`)

```json
{
  "expo": {
    "name": "AR Furniture Visualizer",
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "Camera access for AR features"
      }
    },
    "android": {
      "permissions": ["CAMERA"]
    }
  }
}
```

### Backend Configuration

- **Port**: 3000 (configurable in `server.js`)
- **Upload Size Limit**: 10MB
- **Supported Image Formats**: JPG, PNG, JPEG

## 🌐 API Endpoints

### Image Upload
```
POST /api/upload-base64
Body: { image: base64String, filename: string }
```

### Create 3D Model
```
POST /api/create-3d-model
Body: { imageUrl: string, productName: string }
```

### Check Status
```
GET /api/check-status/:taskId
```

### Save Model
```
POST /api/save-model
Body: { taskId, name, modelUrl, thumbnailUrl, imageUrl }
```

### Get All Models
```
GET /api/saved-models
```

### Delete Model
```
DELETE /api/model/:id
```

## 📦 Dependencies

### Main Dependencies
- `expo`: ~51.0.0
- `react-native`: 0.74.5
- `three`: ^0.160.0
- `expo-camera`: ~15.0.0
- `expo-gl`: ~14.0.0
- `@react-navigation/native`: ^6.1.9

### Backend Dependencies
- `express`: ^4.18.2
- `axios`: ^1.6.0
- `multer`: ^1.4.5
- `cors`: ^2.8.5

## 🐛 Troubleshooting

### Camera Permission Issues
```javascript
// Check camera permissions manually
import { Camera } from 'expo-camera';
const { status } = await Camera.requestCameraPermissionsAsync();
```

### 3D Model Not Loading
- Ensure backend server is running on port 3000
- Check network connectivity
- Verify Meshy API key is valid
- Check console for error messages

### AR Not Working
- AR features require physical device
- iOS: Requires ARKit-compatible device (iPhone 6S+)
- Android: Requires ARCore-compatible device
- Grant camera permissions

### Server Connection Issues
```javascript
// Update API base URL in src/services/api.js
const API_BASE_URL = 'http://YOUR_IP_ADDRESS:3000/api';
```

## 🚧 Production Deployment

### Backend
1. Deploy to cloud service (AWS, Heroku, DigitalOcean)
2. Set up environment variables for API key
3. Configure database for model storage
4. Set up CDN for model files

### Mobile App
1. Build standalone app:
```powershell
expo build:ios
expo build:android
```

2. Submit to App Store/Play Store
3. Update API URLs to production endpoints

## 📝 Future Enhancements

- [ ] Multi-angle photo upload for better 3D models
- [ ] Room scanning for better AR placement
- [ ] Social sharing of AR placements
- [ ] Model customization (colors, materials)
- [ ] Collaborative AR viewing
- [ ] Measurement tools in AR
- [ ] Integration with furniture catalogs
- [ ] Firebase/cloud database integration
- [ ] User authentication
- [ ] Model marketplace

## 🤝 Contributing

This is a professional AR development project. For improvements:

1. Fork the repository
2. Create feature branch
3. Test thoroughly on physical devices
4. Submit pull request

## 📄 License

MIT License - feel free to use for your projects!

## 👨‍💻 Professional AR Developer

Built with expertise in:
- React Native & Expo
- Three.js & WebGL
- ARKit/ARCore
- Meshy AI API
- 3D Graphics Programming
- Mobile AR Development

## 🔗 Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Three.js Documentation](https://threejs.org/docs/)
- [Meshy AI API](https://docs.meshy.ai/)
- [React Navigation](https://reactnavigation.org/)
- [ARKit Documentation](https://developer.apple.com/arkit/)
- [ARCore Documentation](https://developers.google.com/ar)

---

**Ready to visualize furniture in AR!** 🎯📱✨
