import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import APIService from '../services/api';

export default function ModelPreviewScreen({ route, navigation }) {
  const { taskId, modelUrl, thumbnailUrl, imageUrl, imageUri } = route.params;
  const [modelName, setModelName] = useState('');
  const [saving, setSaving] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const glViewRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const frameIdRef = useRef(null);

  const onContextCreate = async (gl) => {
    try {
      // Create renderer
      const renderer = new Renderer({ gl });
      renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      rendererRef.current = renderer;

      // Create scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf0f0f0);
      sceneRef.current = scene;

      // Create camera
      const camera = new THREE.PerspectiveCamera(
        75,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        1000
      );
      camera.position.set(0, 1, 3);
      camera.lookAt(0, 0, 0);

      // Add lights
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(5, 5, 5);
      scene.add(directionalLight);

      const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
      directionalLight2.position.set(-5, 3, -5);
      scene.add(directionalLight2);

      // Load 3D model
      const loader = new GLTFLoader();
      
      // Download model
      console.log('Loading model from:', modelUrl);
      
      try {
        const response = await fetch(modelUrl);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        console.log('Model downloaded, size:', arrayBuffer.byteLength, 'bytes');
        
        loader.parse(
          arrayBuffer,
          '',
          (gltf) => {
            const model = gltf.scene;
            
            // Center and scale model
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 2 / maxDim;
            
            model.scale.multiplyScalar(scale);
            model.position.sub(center.multiplyScalar(scale));
            
            scene.add(model);
            setModelLoaded(true);
            console.log('Model loaded successfully');

            // Animation loop
            let rotation = 0;
            const animate = () => {
              frameIdRef.current = requestAnimationFrame(animate);
              
              rotation += 0.01;
              model.rotation.y = rotation;
              
              renderer.render(scene, camera);
              gl.endFrameEXP();
            };
            
            animate();
          },
          (error) => {
            console.error('Error parsing model:', error);
            Alert.alert('Error', 'Failed to parse 3D model: ' + error.message);
          }
        );
      } catch (fetchError) {
        console.error('Error downloading model:', fetchError);
        Alert.alert('Download Error', `Failed to download model: ${fetchError.message}\n\nURL: ${modelUrl}`);
      }

    } catch (error) {
      console.error('GL Context Error:', error);
      Alert.alert('Error', 'Failed to initialize 3D viewer');
    }
  };

  const handleSaveModel = async () => {
    if (!modelName.trim()) {
      Alert.alert('Name Required', 'Please enter a name for your 3D model');
      return;
    }

    try {
      setSaving(true);

      const result = await APIService.saveModel(
        taskId,
        modelName.trim(),
        modelUrl,
        thumbnailUrl,
        imageUrl
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to save model');
      }

      Alert.alert(
        'Success!',
        'Your 3D model has been saved to your library',
        [
          {
            text: 'View in AR',
            onPress: () => {
              navigation.navigate('AR View', {
                screen: 'ARVisualizer',
                params: { model: result.model }
              });
            }
          },
          {
            text: 'View Library',
            onPress: () => {
              navigation.navigate('AR View', {
                screen: 'ModelLibrary'
              });
            }
          }
        ]
      );

    } catch (error) {
      Alert.alert('Save Failed', error.message);
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* 3D Viewer */}
      <View style={styles.viewerContainer}>
        <GLView
          style={styles.glView}
          onContextCreate={onContextCreate}
        />
        
        {!modelLoaded && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading 3D Model...</Text>
          </View>
        )}

        <View style={styles.viewerOverlay}>
          <View style={styles.rotateHint}>
            <Ionicons name="sync" size={20} color="white" />
            <Text style={styles.rotateHintText}>Auto-rotating</Text>
          </View>
        </View>
      </View>

      {/* Thumbnail Preview */}
      {thumbnailUrl && (
        <View style={styles.thumbnailSection}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <Image
            source={{ uri: thumbnailUrl }}
            style={styles.thumbnail}
            resizeMode="contain"
          />
        </View>
      )}

      {/* Name Input */}
      <View style={styles.nameSection}>
        <Text style={styles.sectionTitle}>Name Your Model</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="e.g., Modern Chair, Coffee Table..."
          value={modelName}
          onChangeText={setModelName}
          maxLength={50}
        />
        <Text style={styles.charCount}>{modelName.length}/50</Text>
      </View>

      {/* Model Info */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Model Information</Text>
        
        <View style={styles.infoRow}>
          <Ionicons name="cube-outline" size={20} color="#666" />
          <Text style={styles.infoLabel}>Format:</Text>
          <Text style={styles.infoValue}>GLB (3D Model)</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="sparkles-outline" size={20} color="#666" />
          <Text style={styles.infoLabel}>Quality:</Text>
          <Text style={styles.infoValue}>30K Polygons</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="color-palette-outline" size={20} color="#666" />
          <Text style={styles.infoLabel}>Textures:</Text>
          <Text style={styles.infoValue}>PBR Materials</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="phone-portrait-outline" size={20} color="#666" />
          <Text style={styles.infoLabel}>AR Ready:</Text>
          <Text style={styles.infoValue}>Yes</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSaveModel}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <>
              <ActivityIndicator color="white" style={{ marginRight: 10 }} />
              <Text style={styles.saveButtonText}>Saving...</Text>
            </>
          ) : (
            <>
              <Ionicons name="save" size={24} color="white" />
              <Text style={styles.saveButtonText}>Save to Library</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.navigate('Upload')}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>Create Another</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  viewerContainer: {
    height: 400,
    backgroundColor: '#000',
    position: 'relative',
  },
  glView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 12,
  },
  viewerOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  rotateHint: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rotateHintText: {
    color: 'white',
    fontSize: 12,
    marginLeft: 6,
  },
  thumbnailSection: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 12,
  },
  nameSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  infoSection: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  actionsSection: {
    padding: 16,
    paddingBottom: 32,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cancelButton: {
    marginTop: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
