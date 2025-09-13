import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { TabNavigator } from './src/navigation/TabNavigator';
import { LoadingScreen } from './src/screens/LoadingScreen';

const AppContent: React.FC = () => {
  const { isWasmEdgeReady, setIsWasmEdgeReady } = useApp();

  if (!isWasmEdgeReady) {
    return <LoadingScreen onWasmEdgeReady={() => setIsWasmEdgeReady(true)} />;
  }

  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}