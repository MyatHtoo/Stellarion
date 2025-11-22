import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  ScrollView,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import APIService from '../services/api';

const { width, height } = Dimensions.get('window');
const SIDEBAR_WIDTH = 120;

export default function ARVisualizerScreen({ route, navigation }) {
  const initialModel = route?.params?.model;
  
  const [permission, requestPermission] = useCameraPermissions();
  const [availableModels, setAvailableModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [placedModels, setPlacedModels] = useState([]);
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const frameIdRef = useRef(null);
  const loadedMeshesRef = useRef({});

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
    loadAvailableModels();
    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, [permission]);

  const loadAvailableModels = async () => {
    try {
      const result = await APIService.getSavedModels();
      if (result.success) {
        setAvailableModels(result.models || []);
      }
    } catch (error) {
      console.error('Error loading models:', error);
    } finally {
      setLoadingModels(false);
    }
  };

  const onContextCreate = async (gl) => {
    try {
      const renderer = new Renderer({ gl, alpha: true });
      renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      renderer.setClearColor(0x000000, 0);
      rendererRef.current = renderer;

      const scene = new THREE.Scene();
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(
        75,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 0);
      cameraRef.current = camera;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
      directionalLight.position.set(5, 10, 5);
      scene.add(directionalLight);

      const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.3);
      directionalLight2.position.set(-5, 5, -5);
      scene.add(directionalLight2);

      const animate = () => {
        frameIdRef.current = requestAnimationFrame(animate);
        renderer.render(scene, camera);
        gl.endFrameEXP();
      };
      animate();

    } catch (error) {
      console.error('GL Context Error:', error);
      Alert.alert('Error', 'Failed to initialize AR viewer');
    }
  };

  const handleSelectModel = async (model) => {
    if (loadedMeshesRef.current[model.id]) {
      placeModelInstance(model);
      return;
    }

    try {
      const loader = new GLTFLoader();
      console.log('Loading model from:', model.modelUrl);
      const response = await fetch(model.modelUrl);
      const arrayBuffer = await response.arrayBuffer();

      loader.parse(
        arrayBuffer,
        '',
        (gltf) => {
          const loadedModel = gltf.scene;
          
          const box = new THREE.Box3().setFromObject(loadedModel);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = 1.5 / maxDim;
          
          loadedModel.scale.multiplyScalar(scale);
          loadedModel.position.sub(center.multiplyScalar(scale));
          
          loadedMeshesRef.current[model.id] = loadedModel;
          placeModelInstance(model);
        },
        (error) => {
          console.error('Error loading model:', error);
          Alert.alert('Error', 'Failed to load 3D model');
        }
      );
    } catch (error) {
      console.error('Error fetching model:', error);
    }
  };

  const placeModelInstance = (model) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const originalMesh = loadedMeshesRef.current[model.id];
    if (!originalMesh) return;

    const instance = originalMesh.clone();
    const instanceId = `${model.id}_${Date.now()}`;
    
    instance.position.set(0, -0.5, -3);
    instance.userData = {
      id: instanceId,
      modelId: model.id,
      name: model.name
    };
    
    scene.add(instance);
    
    setPlacedModels(prev => [...prev, {
      id: instanceId,
      modelId: model.id,
      name: model.name,
      mesh: instance
    }]);
    
    setSelectedModelId(instanceId);
  };

  const handleTouchMove = (event) => {
    const touch = event.nativeEvent;
    
    // If no model selected, try to move the last placed model
    if (!selectedModelId && placedModels.length > 0) {
      const lastPlaced = placedModels[placedModels.length - 1];
      if (lastPlaced && lastPlaced.mesh) {
        const normalizedX = (touch.locationX / width) * 2 - 1;
        const normalizedY = -(touch.locationY / height) * 2 + 1;
        
        lastPlaced.mesh.position.x = normalizedX * 2;
        lastPlaced.mesh.position.y = normalizedY * 2;
        lastPlaced.mesh.position.z = -3;
      }
      return;
    }
    
    const selectedMesh = placedModels.find(m => m.id === selectedModelId)?.mesh;
    
    if (selectedMesh && sceneRef.current) {
      const normalizedX = (touch.locationX / width) * 2 - 1;
      const normalizedY = -(touch.locationY / height) * 2 + 1;
      
      selectedMesh.position.x = normalizedX * 2;
      selectedMesh.position.y = normalizedY * 2;
      selectedMesh.position.z = -3;
    }
  };

  const handleTouchEnd = () => {
    // Keep model selected for easier repositioning
  };

  const handleDeleteSelected = () => {
    if (!selectedModelId) return;
    
    const scene = sceneRef.current;
    const modelToDelete = placedModels.find(m => m.id === selectedModelId);
    
    if (modelToDelete && scene) {
      scene.remove(modelToDelete.mesh);
      setPlacedModels(prev => prev.filter(m => m.id !== selectedModelId));
      setSelectedModelId(null);
    }
  };

  if (!permission) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Requesting camera permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Ionicons name="camera-off" size={64} color="#999" />
        <Text style={styles.permissionText}>Camera permission is required for AR</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="back" />

      <View style={styles.arOverlay}>
        <GLView
          style={styles.glView}
          onContextCreate={onContextCreate}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      </View>

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AR Placement</Text>
        <View style={styles.headerRight}>
          {selectedModelId && (
            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteSelected}>
              <Ionicons name="trash" size={24} color="#FF3B30" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {sidebarVisible && (
        <View style={styles.sidebar}>
          <Text style={styles.sidebarTitle}>Models</Text>
          <ScrollView style={styles.modelList} showsVerticalScrollIndicator={false}>
            {loadingModels ? (
              <ActivityIndicator size="small" color="#007AFF" style={{ marginTop: 20 }} />
            ) : availableModels.length === 0 ? (
              <Text style={styles.emptyText}>No models available</Text>
            ) : (
              availableModels.map((model) => (
                <TouchableOpacity
                  key={model.id}
                  style={styles.modelCard}
                  onPress={() => handleSelectModel(model)}
                  activeOpacity={0.7}
                >
                  {model.thumbnailUrl ? (
                    <Image
                      source={{ uri: model.thumbnailUrl }}
                      style={styles.modelThumbnail}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.modelPlaceholder}>
                      <Ionicons name="cube" size={32} color="#999" />
                    </View>
                  )}
                  <Text style={styles.modelName} numberOfLines={2}>
                    {model.name}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      )}

      <TouchableOpacity 
        style={[styles.toggleButton, { right: sidebarVisible ? SIDEBAR_WIDTH + 8 : 8 }]}
        onPress={() => setSidebarVisible(!sidebarVisible)}
      >
        <Ionicons 
          name={sidebarVisible ? "chevron-forward" : "chevron-back"} 
          size={24} 
          color="white" 
        />
      </TouchableOpacity>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          {placedModels.length === 0
            ? '👆 Tap a model from the sidebar to place it'
            : selectedModelId
            ? '✋ Drag anywhere to move the selected model'
            : '👆 Tap a model to place more, or drag existing ones'}
        </Text>
      </View>

      {placedModels.length > 0 && (
        <View style={styles.countBadge}>
          <Ionicons name="cube" size={16} color="white" />
          <Text style={styles.countText}>{placedModels.length}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  arOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  glView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 12,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  permissionText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 40,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: SIDEBAR_WIDTH,
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    paddingTop: 50,
    paddingBottom: 100,
    zIndex: 20,
  },
  sidebarTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 12,
  },
  modelList: {
    flex: 1,
  },
  modelCard: {
    marginHorizontal: 10,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  modelThumbnail: {
    width: '100%',
    height: 80,
    backgroundColor: '#333',
  },
  modelPlaceholder: {
    width: '100%',
    height: 80,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modelName: {
    color: 'white',
    fontSize: 11,
    textAlign: 'center',
    padding: 6,
  },
  emptyText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  instructions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  instructionText: {
    color: 'white',
    fontSize: 13,
    textAlign: 'center',
  },
  countBadge: {
    position: 'absolute',
    top: 100,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  countText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  toggleButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 25,
  },
});
