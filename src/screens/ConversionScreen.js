import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  Alert,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import APIService from '../services/api';

export default function ConversionScreen({ route, navigation }) {
  const { imageUrl, imageUri } = route.params;
  const [status, setStatus] = useState('uploading');
  const [progress, setProgress] = useState(0);
  const [taskId, setTaskId] = useState(null);
  const [modelData, setModelData] = useState(null);
  const [error, setError] = useState(null);

  // Animation
  const spinValue = new Animated.Value(0);

  useEffect(() => {
    startConversion();
    startSpinAnimation();
  }, []);

  const startSpinAnimation = () => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const startConversion = async () => {
    try {
      setStatus('creating');
      
      // Create 3D model task
      const createResult = await APIService.create3DModel(imageUrl, 'Furniture');
      
      if (!createResult.success) {
        throw new Error(createResult.error || 'Failed to start conversion');
      }

      const newTaskId = createResult.taskId;
      setTaskId(newTaskId);
      setStatus('converting');

      // Poll for completion
      const result = await APIService.pollConversion(
        newTaskId,
        (progressData) => {
          console.log('Progress:', progressData);
          setProgress(progressData.progress || 0);
          
          if (progressData.status === 'PROCESSING') {
            setStatus('processing');
          }
        }
      );

      if (result.status === 'SUCCEEDED') {
        setModelData(result);
        setStatus('completed');
        
        // Navigate to preview after a short delay
        setTimeout(() => {
          navigation.replace('ModelPreview', {
            taskId: newTaskId,
            modelUrl: result.modelUrl,
            thumbnailUrl: result.thumbnailUrl,
            imageUrl: imageUrl,
            imageUri: imageUri
          });
        }, 1500);
      } else {
        throw new Error('Conversion failed');
      }

    } catch (err) {
      console.error('Conversion error:', err);
      setError(err.message);
      setStatus('failed');
      
      Alert.alert(
        'Conversion Failed',
        err.message,
        [
          {
            text: 'Try Again',
            onPress: () => navigation.goBack()
          },
          {
            text: 'Cancel',
            onPress: () => navigation.navigate('Upload'),
            style: 'cancel'
          }
        ]
      );
    }
  };

  const getStatusInfo = () => {
    switch (status) {
      case 'uploading':
        return {
          icon: 'cloud-upload',
          title: 'Uploading Image',
          description: 'Preparing your image for conversion...',
          color: '#007AFF'
        };
      case 'creating':
        return {
          icon: 'rocket',
          title: 'Starting Conversion',
          description: 'Initializing AI model...',
          color: '#007AFF'
        };
      case 'converting':
      case 'processing':
        return {
          icon: 'cube',
          title: 'Converting to 3D',
          description: 'AI is analyzing and creating your 3D model...',
          color: '#FF9500'
        };
      case 'completed':
        return {
          icon: 'checkmark-circle',
          title: 'Conversion Complete!',
          description: 'Your 3D model is ready',
          color: '#34C759'
        };
      case 'failed':
        return {
          icon: 'alert-circle',
          title: 'Conversion Failed',
          description: error || 'Something went wrong',
          color: '#FF3B30'
        };
      default:
        return {
          icon: 'cube',
          title: 'Processing',
          description: 'Please wait...',
          color: '#007AFF'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <View style={styles.container}>
      {/* Source Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay}>
          <Text style={styles.imageLabel}>Original Photo</Text>
        </View>
      </View>

      {/* Status Section */}
      <View style={styles.statusContainer}>
        <Animated.View style={[styles.iconContainer, { transform: [{ rotate: spin }] }]}>
          <Ionicons
            name={statusInfo.icon}
            size={80}
            color={statusInfo.color}
          />
        </Animated.View>

        <Text style={styles.statusTitle}>{statusInfo.title}</Text>
        <Text style={styles.statusDescription}>{statusInfo.description}</Text>

        {/* Progress Bar */}
        {(status === 'converting' || status === 'processing') && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress}%`, backgroundColor: statusInfo.color }
                ]}
              />
            </View>
            <Text style={styles.progressText}>{Math.round(progress)}%</Text>
          </View>
        )}

        {/* Activity Indicator */}
        {status !== 'completed' && status !== 'failed' && (
          <ActivityIndicator
            size="large"
            color={statusInfo.color}
            style={styles.loader}
          />
        )}

        {/* Task ID */}
        {taskId && (
          <Text style={styles.taskId}>Task ID: {taskId.substring(0, 8)}...</Text>
        )}
      </View>

      {/* Info Cards */}
      <View style={styles.infoSection}>
        <View style={styles.infoCard}>
          <Ionicons name="time-outline" size={24} color="#666" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Estimated Time</Text>
            <Text style={styles.infoValue}>2-5 minutes</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="sparkles-outline" size={24} color="#666" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>AI Model</Text>
            <Text style={styles.infoValue}>Meshy-4</Text>
          </View>
        </View>
      </View>

      {/* Tips */}
      <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>💡 Did you know?</Text>
        <Text style={styles.tipsText}>
          The AI analyzes your image from multiple angles and creates a full 3D model with textures and materials.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  imageContainer: {
    height: 200,
    backgroundColor: '#000',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 12,
  },
  imageLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statusContainer: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  statusDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontWeight: '600',
  },
  loader: {
    marginTop: 12,
  },
  taskId: {
    fontSize: 12,
    color: '#999',
    marginTop: 12,
    fontFamily: 'monospace',
  },
  infoSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  infoCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  tipsContainer: {
    backgroundColor: '#FFF9E6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
