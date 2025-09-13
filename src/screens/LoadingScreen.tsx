import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Card } from '../components/Card';
import { WasmEdgeService } from '../services/WasmEdgeService';

interface LoadingScreenProps {
  onWasmEdgeReady: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onWasmEdgeReady }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const wasmEdgeService = WasmEdgeService.getInstance();

  useEffect(() => {
    initializeWasmEdge();
  }, []);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  const updateProgress = (step: number, total: number) => {
    const percentage = Math.round((step / total) * 100);
    setProgress(percentage);
  };

  const initializeWasmEdge = async () => {
    try {
      setIsInitializing(true);
      setError(null);
      addLog('🚀 Iniciando Aura Wallet...');
      updateProgress(1, 7);

      addLog('🔍 Verificando WasmEdge CLI...');
      const wasmEdgeInfo = await wasmEdgeService.checkWasmEdgeCLI();
      updateProgress(2, 7);

      if (!wasmEdgeInfo.available) {
        throw new Error('WasmEdge CLI no está disponible en este dispositivo');
      }

      addLog(`✅ WasmEdge CLI encontrado en: ${wasmEdgeInfo.paths.join(', ')}`);
      addLog(`📊 Versión: ${wasmEdgeInfo.version}`);
      updateProgress(3, 7);

      addLog('🔍 Obteniendo información del runtime...');
      const runtimeInfo = await wasmEdgeService.getRuntimeInfo(wasmEdgeInfo.paths);
      if (runtimeInfo) {
        addLog(`🏗️ Arquitectura: ${runtimeInfo.architecture}`);
        addLog(`📱 Plataforma: ${runtimeInfo.platform}`);
      }
      updateProgress(4, 7);

      addLog('🔍 Verificando capacidades...');
      const capabilities = await wasmEdgeService.checkCapabilities();
      addLog(`⚙️ Capacidades: ${capabilities.join(', ')}`);
      updateProgress(5, 7);

      addLog('📦 Creando archivo WASM de prueba...');
      const wasmFilePath = await wasmEdgeService.createTestWasmFile();
      addLog(`📁 Archivo creado: ${wasmFilePath}`);
      updateProgress(6, 7);

      addLog('🔨 Ejecutando WasmEdge CLI...');
      await wasmEdgeService.executeCLI(wasmFilePath);
      addLog('✅ WasmEdge CLI ejecutado exitosamente');

      addLog('🔗 Probando comunicación...');
      await wasmEdgeService.testCommunication();
      addLog('✅ Comunicación exitosa');

      addLog('🎉 WasmEdge inicializado completamente');
      addLog('🚀 Aura Wallet lista para usar');
      updateProgress(7, 7);

      // Esperar un momento para mostrar el mensaje final
      setTimeout(() => {
        onWasmEdgeReady();
      }, 1000);

    } catch (error) {
      console.error('❌ Error inicializando WasmEdge:', error);
      addLog(`❌ Error: ${error.message}`);
      setError(error.message);
      setIsInitializing(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    setLogs([]);
    setProgress(0);
    initializeWasmEdge();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Aura Wallet</Text>
        <Text style={styles.subtitle}>Inicializando WasmEdge...</Text>
      </View>

      <Card style={styles.progressCard}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>Progreso de inicialización</Text>
          <Text style={styles.progressValue}>{progress}%</Text>
        </View>
        
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        {isInitializing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={styles.loadingText}>Inicializando WasmEdge...</Text>
          </View>
        )}
      </Card>

      {error && (
        <Card style={styles.errorCard}>
          <Text style={styles.errorTitle}>Error de inicialización</Text>
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.retryContainer}>
            <Text style={styles.retryText} onPress={handleRetry}>
              🔄 Reintentar
            </Text>
          </View>
        </Card>
      )}

      <Card style={styles.logsCard}>
        <Text style={styles.logsTitle}>Logs de inicialización</Text>
        <ScrollView style={styles.logsContainer} showsVerticalScrollIndicator={false}>
          {logs.map((log, index) => (
            <Text key={index} style={styles.logText}>{log}</Text>
          ))}
        </ScrollView>
      </Card>

      {!isInitializing && !error && (
        <Card style={styles.successCard}>
          <Text style={styles.successTitle}>✅ ¡Listo!</Text>
          <Text style={styles.successText}>
            WasmEdge está completamente inicializado y Aura Wallet está lista para usar.
          </Text>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#007AFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E5F4FF',
  },
  progressCard: {
    margin: 20,
    marginTop: -40,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  progressValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E5E7',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  errorCard: {
    margin: 20,
    marginTop: 0,
    backgroundColor: '#FFEBEE',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#D32F2F',
    marginBottom: 16,
  },
  retryContainer: {
    alignItems: 'center',
  },
  retryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  logsCard: {
    margin: 20,
    marginTop: 0,
    maxHeight: 300,
  },
  logsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  logsContainer: {
    maxHeight: 200,
  },
  logText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    fontFamily: 'monospace',
  },
  successCard: {
    margin: 20,
    marginTop: 0,
    backgroundColor: '#E8F5E8',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 8,
  },
  successText: {
    fontSize: 14,
    color: '#2E7D32',
    textAlign: 'center',
  },
});
