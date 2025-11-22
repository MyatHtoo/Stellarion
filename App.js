import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import UploadScreen from './src/screens/UploadScreen';
import ConversionScreen from './src/screens/ConversionScreen';
import ModelLibraryScreen from './src/screens/ModelLibraryScreen';
import ModelPreviewScreen from './src/screens/ModelPreviewScreen';
import ARVisualizerScreen from './src/screens/ARVisualizerScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack for Upload Flow
function UploadStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Upload" 
        component={UploadScreen}
        options={{ title: 'Upload Photo' }}
      />
      <Stack.Screen 
        name="Conversion" 
        component={ConversionScreen}
        options={{ title: '3D Conversion' }}
      />
      <Stack.Screen 
        name="ModelPreview" 
        component={ModelPreviewScreen}
        options={{ title: 'Preview & Save' }}
      />
    </Stack.Navigator>
  );
}

// Stack for AR Flow
function ARStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ModelLibrary" 
        component={ModelLibraryScreen}
        options={{ title: 'My 3D Models' }}
      />
      <Stack.Screen 
        name="ARVisualizer" 
        component={ARVisualizerScreen}
        options={{ 
          title: 'AR View',
          headerShown: false 
        }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Create') {
              iconName = focused ? 'camera' : 'camera-outline';
            } else if (route.name === 'AR View') {
              iconName = focused ? 'cube' : 'cube-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Tab.Screen 
          name="Create" 
          component={UploadStack}
          options={{ headerShown: false }}
        />
        <Tab.Screen 
          name="AR View" 
          component={ARStack}
          options={{ headerShown: false }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
