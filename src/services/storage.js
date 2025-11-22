import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local Storage Service
 */
class StorageService {
  // Save model to local storage
  static async saveModelLocally(model) {
    try {
      const models = await this.getAllModels();
      models.push(model);
      await AsyncStorage.setItem('saved_models', JSON.stringify(models));
      return true;
    } catch (error) {
      console.error('Error saving model:', error);
      return false;
    }
  }

  // Get all models from local storage
  static async getAllModels() {
    try {
      const modelsJson = await AsyncStorage.getItem('saved_models');
      return modelsJson ? JSON.parse(modelsJson) : [];
    } catch (error) {
      console.error('Error getting models:', error);
      return [];
    }
  }

  // Delete model from local storage
  static async deleteModel(modelId) {
    try {
      const models = await this.getAllModels();
      const filteredModels = models.filter(m => m.id !== modelId);
      await AsyncStorage.setItem('saved_models', JSON.stringify(filteredModels));
      return true;
    } catch (error) {
      console.error('Error deleting model:', error);
      return false;
    }
  }

  // Clear all models
  static async clearAllModels() {
    try {
      await AsyncStorage.removeItem('saved_models');
      return true;
    } catch (error) {
      console.error('Error clearing models:', error);
      return false;
    }
  }

  // Save app settings
  static async saveSetting(key, value) {
    try {
      await AsyncStorage.setItem(`setting_${key}`, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error saving setting:', error);
      return false;
    }
  }

  // Get app setting
  static async getSetting(key, defaultValue = null) {
    try {
      const value = await AsyncStorage.getItem(`setting_${key}`);
      return value ? JSON.parse(value) : defaultValue;
    } catch (error) {
      console.error('Error getting setting:', error);
      return defaultValue;
    }
  }
}

export default StorageService;
