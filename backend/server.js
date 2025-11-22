// ============================================
// AR FURNITURE APP - BACKEND SERVER
// Express Server with Meshy API & Cloud Storage
// ============================================

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const FormData = require('form-data');

const app = express();
const PORT = 3000;

// Meshy API Configuration
const MESHY_API_KEY = 'msy_BO62XMcAXyvcYttvXRLCQx4OSnyKJaUHCoOG';
const MESHY_API_BASE = 'https://api.meshy.ai/openapi/v1/image-to-3d';

// Storage Configuration
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const MODELS_DIR = path.join(__dirname, 'models');

// Ensure directories exist
(async () => {
    try {
        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        await fs.mkdir(MODELS_DIR, { recursive: true });
    } catch (error) {
        console.error('Error creating directories:', error);
    }
})();

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'furniture-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only .png, .jpg and .jpeg format allowed!'));
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/models', express.static(MODELS_DIR));

// In-memory storage for models (use database in production)
let modelsDatabase = [];

// Load existing models from disk on startup
(async () => {
    try {
        const files = await fs.readdir(MODELS_DIR);
        const glbFiles = files.filter(file => file.endsWith('.glb'));
        
        console.log(`📦 Found ${glbFiles.length} existing GLB models`);
        
        for (const filename of glbFiles) {
            const taskId = filename.replace('.glb', '');
            const stats = await fs.stat(path.join(MODELS_DIR, filename));
            
            // Check if model already in database
            if (!modelsDatabase.find(m => m.id === taskId)) {
                modelsDatabase.push({
                    id: taskId,
                    name: `Model ${taskId.substring(0, 8)}`,
                    modelUrl: `http://192.168.1.118:${PORT}/models/${filename}`,
                    thumbnailUrl: `http://192.168.1.118:${PORT}/models/${filename}`,
                    imageUrl: null,
                    createdAt: stats.birthtime.toISOString(),
                    fileSize: stats.size
                });
                console.log(`  ✅ Loaded: ${filename}`);
            }
        }
        
        console.log(`📚 Total models in database: ${modelsDatabase.length}`);
    } catch (error) {
        console.error('Error loading existing models:', error);
    }
})();

// ============================================
// UPLOAD ENDPOINTS
// ============================================

/**
 * Upload furniture image
 * POST /api/upload
 */
app.post('/api/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const imageUrl = `https://perimorphic-jaleesa-intervenular.ngrok-free.dev/uploads/${req.file.filename}`;

        console.log('Image uploaded:', imageUrl);
        console.log('✅ Using ngrok public URL for Meshy API compatibility');

        res.json({
            success: true,
            imageUrl,
            filename: req.file.filename,
            message: 'Image uploaded successfully'
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Upload base64 image
 * POST /api/upload-base64
 */
app.post('/api/upload-base64', async (req, res) => {
    try {
        const { image, filename } = req.body;

        if (!image) {
            return res.status(400).json({
                success: false,
                error: 'No image data provided'
            });
        }

        // Extract base64 data
        const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            return res.status(400).json({
                success: false,
                error: 'Invalid base64 image format'
            });
        }

        const imageBuffer = Buffer.from(matches[2], 'base64');
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = matches[1].split('/')[1];
        const savedFilename = filename || `furniture-${uniqueSuffix}.${ext}`;
        const filePath = path.join(UPLOAD_DIR, savedFilename);

        await fs.writeFile(filePath, imageBuffer);

        const imageUrl = `https://perimorphic-jaleesa-intervenular.ngrok-free.dev/uploads/${savedFilename}`;

        console.log('Base64 image uploaded:', imageUrl);

        res.json({
            success: true,
            imageUrl,
            filename: savedFilename,
            message: 'Image uploaded successfully'
        });

    } catch (error) {
        console.error('Base64 upload error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ============================================
// MESHY API ENDPOINTS
// ============================================

/**
 * Create 3D model from image
 * POST /api/create-3d-model
 */
app.post('/api/create-3d-model', async (req, res) => {
    try {
        const { imageUrl, productName } = req.body;

        if (!imageUrl) {
            return res.status(400).json({
                success: false,
                error: 'Image URL is required'
            });
        }

        console.log('Creating 3D model for:', productName || 'Unnamed');
        console.log('Image URL:', imageUrl);
        console.log('API Endpoint:', MESHY_API_BASE);

        // Create image-to-3D task using publicly accessible URL
        // Note: The image must be accessible from the internet for Meshy to download it
        const response = await axios.post(
            MESHY_API_BASE,
            {
                image_url: imageUrl,
                enable_pbr: true,
                ai_model: 'meshy-4',
                topology: 'quad',
                target_polycount: 30000
            },
            {
                headers: {
                    'Authorization': `Bearer ${MESHY_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('Task created:', response.data);

        res.json({
            success: true,
            taskId: response.data.result,
            message: '3D model generation started'
        });

    } catch (error) {
        console.error('========================================');
        console.error('ERROR creating 3D model:');
        console.error('Error message:', error.message);
        console.error('Response status:', error.response?.status);
        console.error('Response data:', JSON.stringify(error.response?.data, null, 2));
        console.error('========================================');
        
        // Extract detailed error message
        let errorMessage = error.message;
        if (error.response?.data) {
            if (typeof error.response.data === 'string') {
                errorMessage = error.response.data;
            } else if (error.response.data.message) {
                errorMessage = error.response.data.message;
            } else {
                errorMessage = JSON.stringify(error.response.data);
            }
        }
        
        res.status(error.response?.status || 500).json({
            success: false,
            error: errorMessage,
            details: error.response?.data
        });
    }
});

/**
 * Check 3D model generation status
 * GET /api/check-status/:taskId
 */
app.get('/api/check-status/:taskId', async (req, res) => {
    try {
        const { taskId } = req.params;

        const response = await axios.get(
            `${MESHY_API_BASE}/${taskId}`,
            {
                headers: {
                    'Authorization': `Bearer ${MESHY_API_KEY}`
                }
            }
        );

        res.json({
            success: true,
            status: response.data.status,
            progress: response.data.progress,
            modelUrl: response.data.model_urls?.glb,
            thumbnailUrl: response.data.thumbnail_url,
            data: response.data
        });

    } catch (error) {
        console.error('Error checking status:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
});

// ============================================
// MODEL MANAGEMENT ENDPOINTS
// ============================================

/**
 * Save 3D model to cloud/storage
 * POST /api/save-model
 */
app.post('/api/save-model', async (req, res) => {
    try {
        const { taskId, name, modelUrl, thumbnailUrl, imageUrl } = req.body;

        if (!taskId || !name || !modelUrl) {
            return res.status(400).json({
                success: false,
                error: 'taskId, name, and modelUrl are required'
            });
        }

        // Download GLB file
        const modelResponse = await axios.get(modelUrl, {
            responseType: 'arraybuffer'
        });

        const modelFilename = `${taskId}.glb`;
        const modelPath = path.join(MODELS_DIR, modelFilename);
        await fs.writeFile(modelPath, modelResponse.data);

        // Save model metadata
        const model = {
            id: taskId,
            name,
            modelUrl: `http://192.168.1.118:${PORT}/models/${modelFilename}`,
            thumbnailUrl,
            imageUrl,
            createdAt: new Date().toISOString(),
            fileSize: modelResponse.data.length
        };

        modelsDatabase.push(model);

        console.log('Model saved:', model.name);

        res.json({
            success: true,
            model,
            message: 'Model saved successfully'
        });

    } catch (error) {
        console.error('Error saving model:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Get all saved models
 * GET /api/saved-models
 */
app.get('/api/saved-models', async (req, res) => {
    try {
        console.log('📚 Fetching saved models. Total in database:', modelsDatabase.length);
        res.json({
            success: true,
            models: modelsDatabase.sort((a, b) => 
                new Date(b.createdAt) - new Date(a.createdAt)
            )
        });
    } catch (error) {
        console.error('Error fetching models:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Get single model by ID
 * GET /api/model/:id
 */
app.get('/api/model/:id', async (req, res) => {
    try {
        const model = modelsDatabase.find(m => m.id === req.params.id);

        if (!model) {
            return res.status(404).json({
                success: false,
                error: 'Model not found'
            });
        }

        res.json({
            success: true,
            model
        });
    } catch (error) {
        console.error('Error fetching model:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Delete model
 * DELETE /api/model/:id
 */
app.delete('/api/model/:id', async (req, res) => {
    try {
        const modelIndex = modelsDatabase.findIndex(m => m.id === req.params.id);

        if (modelIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Model not found'
            });
        }

        const model = modelsDatabase[modelIndex];

        // Delete file
        try {
            const filename = path.basename(new URL(model.modelUrl).pathname);
            await fs.unlink(path.join(MODELS_DIR, filename));
        } catch (err) {
            console.error('Error deleting file:', err);
        }

        modelsDatabase.splice(modelIndex, 1);

        res.json({
            success: true,
            message: 'Model deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting model:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔════════════════════════════════════════╗
║   AR FURNITURE APP - API SERVER       ║
╚════════════════════════════════════════╝

✅ Server running on: http://0.0.0.0:${PORT}
✅ Local: http://localhost:${PORT}
✅ Network: http://192.168.1.118:${PORT}
✅ Meshy API configured
✅ File uploads enabled
✅ Model storage ready

Available endpoints:
📤 POST /api/upload
📤 POST /api/upload-base64
🎨 POST /api/create-3d-model
📊 GET  /api/check-status/:taskId
💾 POST /api/save-model
📚 GET  /api/saved-models
📦 GET  /api/model/:id
🗑️  DELETE /api/model/:id

Press Ctrl+C to stop the server
    `);
});

// Error handling
process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error);
});
