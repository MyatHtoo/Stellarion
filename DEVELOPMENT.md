# AR Furniture Visualizer - Development Notes

## Architecture Overview

### Frontend Architecture (React Native + Expo)

```
App.js (Root)
├── Navigation (Tab + Stack)
│   ├── Home Tab
│   │   └── HomeScreen
│   ├── Create Tab (Stack)
│   │   ├── UploadScreen
│   │   ├── ConversionScreen
│   │   └── ModelPreviewScreen
│   └── AR View Tab (Stack)
│       ├── ModelLibraryScreen
│       └── ARVisualizerScreen
```

### Backend Architecture (Node.js + Express)

```
server.js
├── Upload Endpoints
│   ├── POST /api/upload
│   └── POST /api/upload-base64
├── Meshy API Endpoints
│   ├── POST /api/create-3d-model
│   └── GET /api/check-status/:taskId
└── Model Management
    ├── POST /api/save-model
    ├── GET /api/saved-models
    ├── GET /api/model/:id
    └── DELETE /api/model/:id
```

## Key Technologies

### 3D Rendering Stack
- **Three.js**: Core 3D graphics library
- **Expo GL**: WebGL implementation for React Native
- **Expo Three**: Bridge between Three.js and React Native
- **GLTFLoader**: Loading .glb 3D model files

### AR Implementation
- **Expo Camera**: Camera access and AR foundation
- **ARKit** (iOS): Apple's AR framework
- **ARCore** (Android): Google's AR framework
- **Three.js Scene**: 3D model rendering over camera

### API Integration
- **Meshy AI API**: Image-to-3D conversion
- **Axios**: HTTP client for API calls
- **Polling**: Status checking during conversion

## Workflow Details

### 1. Photo Upload Flow
```
User selects image
↓
Convert to base64
↓
Upload to backend (/api/upload-base64)
↓
Backend saves to /uploads
↓
Returns public URL
```

### 2. 3D Conversion Flow
```
Send image URL to Meshy API
↓
Receive task ID
↓
Poll status every 5 seconds
↓
Track progress (0-100%)
↓
Conversion complete
↓
Receive GLB model URL
```

### 3. Model Preview Flow
```
Download GLB file
↓
Parse with GLTFLoader
↓
Create Three.js scene
↓
Add lights and camera
↓
Center and scale model
↓
Animate rotation
↓
Render to GLView
```

### 4. AR Visualization Flow
```
Initialize camera
↓
Create transparent GL scene
↓
Load 3D model
↓
Overlay on camera feed
↓
Apply user transformations
↓
Render in real-time
```

## Technical Challenges & Solutions

### Challenge 1: Loading GLB in React Native
**Problem**: Three.js loaders designed for web
**Solution**: Download as ArrayBuffer, parse with GLTFLoader

```javascript
const response = await fetch(modelUrl);
const arrayBuffer = await response.arrayBuffer();
loader.parse(arrayBuffer, '', (gltf) => {
  // Model loaded
});
```

### Challenge 2: AR Camera Overlay
**Problem**: Need 3D content over camera
**Solution**: Transparent GL scene over Camera component

```javascript
<Camera>
  <GLView style={transparent} />
</Camera>
```

### Challenge 3: Model Positioning
**Problem**: Models not centered or scaled properly
**Solution**: Calculate bounding box and normalize

```javascript
const box = new THREE.Box3().setFromObject(model);
const center = box.getCenter(new THREE.Vector3());
const size = box.getSize(new THREE.Vector3());
const maxDim = Math.max(size.x, size.y, size.z);
const scale = targetSize / maxDim;
```

### Challenge 4: Async Conversion Tracking
**Problem**: Need to track long-running conversions
**Solution**: Polling with exponential backoff

```javascript
async pollConversion(taskId, onProgress) {
  for (let i = 0; i < maxAttempts; i++) {
    const result = await checkStatus(taskId);
    if (result.status === 'SUCCEEDED') return result;
    await sleep(5000);
  }
}
```

## Performance Optimizations

### 1. Model Loading
- Stream download for large files
- Lazy load models in library
- Cache downloaded models

### 2. AR Rendering
- Limit polygon count (30K target)
- Optimize lighting (ambient + 2 directional)
- Frame rate management (60fps target)

### 3. Memory Management
- Dispose Three.js objects when done
- Cancel animation frames on unmount
- Clear model cache periodically

## API Rate Limits & Costs

### Meshy AI API
- **Rate Limit**: Check Meshy docs
- **Cost**: Per conversion (check pricing)
- **Quality**: Higher polycount = better quality but larger files

## Testing Checklist

### Development Testing
- [ ] Photo upload from camera
- [ ] Photo upload from gallery
- [ ] Base64 encoding works
- [ ] Backend receives images
- [ ] Meshy API integration
- [ ] Progress tracking updates
- [ ] Model preview renders
- [ ] Model naming and saving
- [ ] Library displays models
- [ ] Model deletion works

### AR Testing (Physical Device Required)
- [ ] Camera permissions granted
- [ ] Camera feed visible
- [ ] 3D model loads in AR
- [ ] Model positioned correctly
- [ ] Rotation controls work
- [ ] Position controls work
- [ ] Scale controls work
- [ ] Reset functionality works
- [ ] Lighting looks realistic
- [ ] Performance is smooth (30fps+)

### Edge Cases
- [ ] No internet connection
- [ ] Server offline
- [ ] Invalid image format
- [ ] Large image files (>10MB)
- [ ] Conversion timeout
- [ ] API errors
- [ ] Empty model library
- [ ] Camera permission denied

## Deployment Considerations

### Backend Production
1. **Environment Variables**: Use .env for API keys
2. **Database**: Switch from in-memory to MongoDB/PostgreSQL
3. **File Storage**: Use S3/Cloud Storage instead of local files
4. **API Security**: Add authentication and rate limiting
5. **HTTPS**: Use SSL certificates
6. **CDN**: Serve models from CDN for faster loading

### Mobile App Production
1. **Build**: Create production builds for iOS/Android
2. **Code Signing**: Set up certificates
3. **API URLs**: Update to production endpoints
4. **Analytics**: Add crash reporting (Sentry, etc.)
5. **Testing**: TestFlight (iOS) and Beta (Android)
6. **Store Submission**: Prepare assets and descriptions

## Future Enhancements

### Phase 1 (Near-term)
- [ ] Multi-image upload for better 3D models
- [ ] Model thumbnail caching
- [ ] Offline mode with local storage
- [ ] Share AR screenshots
- [ ] Measurement tools (dimensions in AR)

### Phase 2 (Medium-term)
- [ ] User authentication (Firebase/Auth0)
- [ ] Cloud sync across devices
- [ ] Room scanning for better placement
- [ ] Custom materials and colors
- [ ] Model marketplace

### Phase 3 (Long-term)
- [ ] Multi-user AR collaboration
- [ ] AI-powered room design suggestions
- [ ] Integration with furniture retailers
- [ ] Social features and sharing
- [ ] AR filters and effects

## Known Limitations

1. **AR on Simulators**: Limited functionality, needs physical device
2. **Model Quality**: Depends on input photo quality
3. **Conversion Time**: 2-5 minutes per model
4. **File Size**: Larger models = longer load times
5. **Device Support**: Requires ARKit (iOS) or ARCore (Android)
6. **Lighting**: AR looks best in well-lit environments

## Resources

- [Three.js Docs](https://threejs.org/docs/)
- [Expo GL Docs](https://docs.expo.dev/versions/latest/sdk/gl-view/)
- [Meshy API Docs](https://docs.meshy.ai/)
- [React Navigation](https://reactnavigation.org/)
- [ARKit Guide](https://developer.apple.com/arkit/)
- [ARCore Guide](https://developers.google.com/ar)

---

**Last Updated**: November 2025
**Developer**: Professional AR Developer
