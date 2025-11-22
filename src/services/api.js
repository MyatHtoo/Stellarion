import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.118:3000/api';

/**
 * API Service for AR Furniture App
 */
class APIService {
  /**
   * Upload image from base64
   */
  static async uploadBase64Image(base64Image, filename = null) {
    try {
      const response = await axios.post(`${API_BASE_URL}/upload-base64`, {
        image: base64Image,
        filename
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Create 3D model from image URL
   */
  static async create3DModel(imageUrl, productName) {
    try {
      const response = await axios.post(`${API_BASE_URL}/create-3d-model`, {
        imageUrl,
        productName
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Check conversion status
   */
  static async checkStatus(taskId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/check-status/${taskId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Poll for conversion completion
   */
  static async pollConversion(taskId, onProgress = null, maxAttempts = 60) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const result = await this.checkStatus(taskId);
        
        if (onProgress) {
          onProgress(result);
        }

        if (result.status === 'SUCCEEDED') {
          return result;
        } else if (result.status === 'FAILED') {
          throw new Error('3D model generation failed');
        }

        // Wait 5 seconds before next check
        await new Promise(resolve => setTimeout(resolve, 5000));
      } catch (error) {
        if (attempt === maxAttempts - 1) {
          throw error;
        }
      }
    }

    throw new Error('Conversion timeout - please try again');
  }

  /**
   * Save model to cloud storage
   */
  static async saveModel(taskId, name, modelUrl, thumbnailUrl, imageUrl) {
    try {
      const response = await axios.post(`${API_BASE_URL}/save-model`, {
        taskId,
        name,
        modelUrl,
        thumbnailUrl,
        imageUrl
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get all saved models
   */
  static async getSavedModels() {
    try {
      const response = await axios.get(`${API_BASE_URL}/saved-models`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get single model by ID
   */
  static async getModel(id) {
    try {
      const response = await axios.get(`${API_BASE_URL}/model/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete model
   */
  static async deleteModel(id) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/model/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors
   */
  static handleError(error) {
    if (error.response) {
      return new Error(error.response.data.error || 'API request failed');
    } else if (error.request) {
      return new Error('No response from server - please check if server is running');
    } else {
      return new Error(error.message || 'Unknown error occurred');
    }
  }
}

export default APIService;
