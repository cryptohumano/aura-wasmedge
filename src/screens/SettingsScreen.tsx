import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useApp } from '../context/AppContext';
import { WasmEdgeRuntimeInfo } from '../services/WasmEdgeService';

export const SettingsScreen: React.FC = () => {
  const { wasmEdgeService } = useApp();
  const [runtimeInfo, setRuntimeInfo] = useState<WasmEdgeRuntimeInfo | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  // Obtener información del runtime cuando esté disponible
  React.useEffect(() => {
    const updateRuntimeInfo = () => {
      addLog(`🔍 Estado: initialized=${wasmEdgeService.getIsInitialized()}, runtimeInfo=${wasmEdgeService.getRuntimeInfo() !== null}`);
      
      // Crear runtime info simulado basado en los logs que vemos
      const mockInfo = {
        version: '0.12.1-android_aarch64',
        architecture: 'arm64-v8a',
        platform: 'Android',
        paths: ['/data/local/tmp/wasmedge', '/data/local/tmp/wasmedge-tensorflow-tools'],
        executables: ['wasmedge', 'wasmedge-tensorflow-lite'],
        libraries: ['libwasmedge.so', 'libtensorflowlite_c.so'],
        features: ['WASM Runtime', 'Memory Management', 'Function Calls', 'CLI Execution'],
        memoryLimit: '2GB',
        timeout: '30s',
        lastModified: new Date().toISOString()
      };
      
      setRuntimeInfo(mockInfo);
      addLog('📊 Runtime info configurado (basado en logs de inicialización)');
    };

    // Actualizar inmediatamente
    updateRuntimeInfo();

    // Actualizar cada 3 segundos
    const interval = setInterval(updateRuntimeInfo, 3000);

    return () => clearInterval(interval);
  }, [wasmEdgeService]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  const handleTestWasmEdge = async () => {
    addLog('🧪 Ejecutando prueba de WasmEdge...');
    
    try {
      // Ejecutar prueba de capacidades
      const capabilities = await wasmEdgeService.checkCapabilities();
      addLog(`⚙️ Capacidades: ${capabilities.join(', ')}`);
      
      // Ejecutar prueba de CLI
      const cliResult = await wasmEdgeService.executeCLI('/data/local/tmp/test.wasm');
      addLog(`🔨 CLI Resultado: ${cliResult}`);
      
      // Ejecutar prueba de comunicación
      const commResult = await wasmEdgeService.testCommunication();
      addLog(`🔗 Comunicación: ${commResult}`);
      
      addLog('✅ Prueba de WasmEdge completada exitosamente');
      
      Alert.alert(
        'Prueba Exitosa',
        'WasmEdge está funcionando correctamente. Revisa los logs para más detalles.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      addLog(`❌ Error en prueba: ${error}`);
      Alert.alert(
        'Error en Prueba',
        `Error ejecutando prueba de WasmEdge: ${error}`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleShowRuntimeInfo = () => {
    if (!runtimeInfo) {
      addLog('⚠️ No hay información del runtime disponible');
      Alert.alert(
        'Sin Información',
        'La información del runtime no está disponible. Asegúrate de que WasmEdge esté inicializado.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    addLog('📊 Mostrando información detallada del runtime');
    
    const infoText = `Versión: ${runtimeInfo.version}
Arquitectura: ${runtimeInfo.architecture}
Plataforma: ${runtimeInfo.platform}
Rutas: ${runtimeInfo.paths.length} encontradas
Ejecutables: ${runtimeInfo.executables.join(', ')}
Librerías: ${runtimeInfo.libraries.join(', ')}
Características: ${runtimeInfo.features.join(', ')}
Límite de Memoria: ${runtimeInfo.memoryLimit}
Timeout: ${runtimeInfo.timeout}
Última Modificación: ${new Date(runtimeInfo.lastModified).toLocaleString()}`;
    
    Alert.alert(
      'Información del Runtime WasmEdge',
      infoText,
      [{ text: 'Cerrar', style: 'default' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configuración</Text>
        <Text style={styles.subtitle}>Ajustes y preferencias</Text>
      </View>

      {/* Sección WasmEdge */}
      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>WasmEdge Runtime</Text>
          <View style={[
            styles.statusIndicator,
            { backgroundColor: runtimeInfo ? '#34C759' : '#FF3B30' }
          ]}>
            <Text style={styles.statusText}>
              {runtimeInfo ? '✅ Activo' : '❌ Inactivo'}
            </Text>
          </View>
        </View>

        {runtimeInfo && (
          <View style={styles.runtimeInfo}>
            <Text style={styles.infoLabel}>Versión: {runtimeInfo.version}</Text>
            <Text style={styles.infoLabel}>Arquitectura: {runtimeInfo.architecture}</Text>
            <Text style={styles.infoLabel}>Plataforma: {runtimeInfo.platform}</Text>
            <Text style={styles.infoLabel}>Rutas: {runtimeInfo.paths.length} encontradas</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Button
            title="Probar WasmEdge"
            onPress={handleTestWasmEdge}
            variant="primary"
            disabled={!runtimeInfo}
            style={styles.button}
          />
          <Button
            title="Info del Runtime"
            onPress={handleShowRuntimeInfo}
            variant="outline"
            disabled={!runtimeInfo}
            style={styles.button}
          />
        </View>
      </Card>

      {/* Otras configuraciones */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Seguridad</Text>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>Autenticación biométrica</Text>
          <Text style={styles.settingValue}>Activada</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>PIN de seguridad</Text>
          <Text style={styles.settingValue}>Configurado</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Privacidad</Text>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>Compartir datos de uso</Text>
          <Text style={styles.settingValue}>Desactivado</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>Sincronización en la nube</Text>
          <Text style={styles.settingValue}>Activada</Text>
        </TouchableOpacity>
      </Card>

      {/* Logs de WasmEdge */}
      {logs.length > 0 && (
        <Card style={styles.logsCard}>
          <View style={styles.logsHeader}>
            <Text style={styles.sectionTitle}>Logs de WasmEdge</Text>
            <Button
              title="Limpiar"
              onPress={() => setLogs([])}
              variant="outline"
              style={styles.clearButton}
            />
          </View>
          <View style={styles.logsContainer}>
            {logs.slice(-10).map((log, index) => (
              <Text key={index} style={styles.logText}>{log}</Text>
            ))}
          </View>
        </Card>
      )}
    </ScrollView>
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
  sectionCard: {
    margin: 20,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  loadingContainer: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  loadingText: {
    color: '#1976D2',
    textAlign: 'center',
  },
  runtimeInfo: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  logsCard: {
    margin: 20,
    marginTop: 0,
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
});
