# Aura Wallet - Aplicación de Credenciales Verificables

Una aplicación de wallet digital tipo Google Pay/Apple Pay que utiliza WasmEdge para la verificación de credenciales verificables en dispositivos Android.

## 📱 Características

- **Wallet Digital**: Interfaz similar a Google Pay/Apple Pay para credenciales
- **WasmEdge Integration**: Verificación real de credenciales usando WebAssembly
- **Navegación por Pestañas**: Pantalla principal de wallet y configuración
- **Pantalla de Carga**: Espera hasta que WasmEdge esté completamente inicializado
- **Logs Detallados**: Monitoreo completo del proceso de inicialización

## 🏗️ Arquitectura del Proyecto

```
AuraWalletExpo/
├── App.tsx                    # Punto de entrada principal
├── index.ts                   # Registro de la aplicación
├── src/
│   ├── components/            # Componentes reutilizables
│   │   ├── Card.tsx          # Componente de tarjeta
│   │   └── Button.tsx        # Componente de botón
│   ├── context/              # Context API para estado global
│   │   └── AppContext.tsx    # Contexto principal de la app
│   ├── navigation/           # Configuración de navegación
│   │   └── TabNavigator.tsx  # Navegador de pestañas
│   ├── screens/              # Pantallas de la aplicación
│   │   ├── WalletScreen.tsx  # Pantalla principal del wallet
│   │   ├── SettingsScreen.tsx # Pantalla de configuración
│   │   └── LoadingScreen.tsx # Pantalla de carga
│   ├── services/             # Servicios de la aplicación
│   │   └── WasmEdgeService.ts # Servicio principal de WasmEdge
│   └── types/                # Definiciones de tipos TypeScript
│       └── index.ts          # Tipos principales
├── android/                  # Configuración específica de Android
└── assets/                   # Recursos estáticos
```

## 🚀 Instalación y Configuración

### ⚡ Instalación Automática (Recomendada)

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/aura-wallet.git
cd aura-wallet

# 2. Ejecutar configuración automática
chmod +x scripts/setup.sh
./scripts/setup.sh

# 3. Iniciar desarrollo
make dev
# O
./scripts/dev.sh
```

### 🐳 Instalación con Docker

```bash
# Construir y ejecutar con Docker Compose
make docker-compose-build

# O manualmente
docker-compose up --build
```

### 📋 Instalación Manual

#### Prerrequisitos

- Node.js 18+ 
- npm o yarn
- Expo CLI
- Android Studio (para desarrollo Android)
- Dispositivo Android con WasmEdge instalado

#### 1. Instalación de Dependencias

```bash
# Instalar dependencias del proyecto
npm install

# O usando yarn
yarn install
```

### 2. Configuración de WasmEdge para Android

#### Compilación de WasmEdge

```bash
# Clonar el repositorio de WasmEdge
git clone https://github.com/WasmEdge/WasmEdge.git
cd WasmEdge

# Configurar para Android ARM64
mkdir build && cd build
cmake .. \
  -DCMAKE_TOOLCHAIN_FILE=$ANDROID_NDK/build/cmake/android.toolchain.cmake \
  -DANDROID_ABI=arm64-v8a \
  -DANDROID_PLATFORM=android-21 \
  -DCMAKE_BUILD_TYPE=Release \
  -DWASMEDGE_BUILD_AOT_RUNTIME=ON \
  -DWASMEDGE_BUILD_SHARED_LIB=ON

# Compilar
make -j$(nproc)

# Los binarios se generarán en:
# - build/tools/wasmedge/wasmedge
# - build/tools/wasmedge-tensorflow-lite/wasmedge-tensorflow-lite
```

#### Instalación en el Dispositivo Android

```bash
# Habilitar depuración USB en el dispositivo Android
# Conectar el dispositivo y verificar conexión
adb devices

# Crear directorio en el dispositivo
adb shell mkdir -p /data/local/tmp/wasmedge

# Copiar binarios compilados
adb push build/tools/wasmedge/wasmedge /data/local/tmp/wasmedge/
adb push build/tools/wasmedge-tensorflow-lite/wasmedge-tensorflow-lite /data/local/tmp/wasmedge/

# Dar permisos de ejecución
adb shell chmod +x /data/local/tmp/wasmedge/wasmedge
adb shell chmod +x /data/local/tmp/wasmedge/wasmedge-tensorflow-lite

# Verificar instalación
adb shell /data/local/tmp/wasmedge/wasmedge --version
```

### 3. Ejecución de la Aplicación

```bash
# Iniciar el servidor de desarrollo
npx expo start

# Para Android específicamente
npx expo start --android

# Con limpieza de caché (recomendado)
npx expo start --clear
```

## ⚡ Comandos Rápidos

### 🛠️ Comandos Make

```bash
# Ver todos los comandos disponibles
make help

# Configuración inicial
make setup

# Desarrollo
make dev              # Iniciar modo desarrollo
make dev-android      # Iniciar en Android
make dev-ios          # Iniciar en iOS
make dev-web          # Iniciar en Web

# Construcción
make build            # Construir para todas las plataformas
make build-android    # Construir solo Android
make build-ios        # Construir solo iOS

# WasmEdge
make wasmedge         # Compilar WasmEdge para Android
make wasmedge-install # Instalar WasmEdge en dispositivo

# Utilidades
make clean            # Limpiar archivos generados
make lint             # Ejecutar linting
make test             # Ejecutar tests
make check-env        # Verificar entorno
make reset            # Reset completo
```

### 🐳 Comandos Docker

```bash
# Desarrollo con Docker
make docker-compose

# Construir imagen
make docker

# Ejecutar en contenedor
make docker-run
```

### 📱 Comandos de Desarrollo

```bash
# Iniciar desarrollo
npm start
# O
npx expo start

# Limpiar caché
npx expo start --clear

# Construir para producción
npx expo export --platform android
npx expo export --platform ios
```

## 🔧 Configuración Técnica

### WasmEdge Service

El `WasmEdgeService` maneja toda la lógica de comunicación con WasmEdge:

- **Detección automática** de rutas de WasmEdge en Android
- **Verificación de capacidades** del runtime
- **Ejecución de comandos** WasmEdge CLI
- **Creación de archivos WASM** de prueba
- **Monitoreo del estado** del runtime

### Rutas de WasmEdge en Android

La aplicación busca WasmEdge en las siguientes ubicaciones:

```typescript
const wasmEdgePaths = [
  '/data/local/tmp/wasmedge',
  '/data/local/tmp/wasmedge-tensorflow-tools',
  '/system/bin/wasmedge',
  '/system/xbin/wasmedge'
];
```

### Flujo de Inicialización

1. **Pantalla de Carga**: Muestra progreso de inicialización
2. **Detección de WasmEdge**: Busca binarios en rutas conocidas
3. **Verificación de Capacidades**: Prueba funcionalidades del runtime
4. **Creación de Archivo WASM**: Genera archivo de prueba
5. **Ejecución de Prueba**: Ejecuta comando WasmEdge CLI
6. **Verificación de Comunicación**: Confirma que el runtime funciona
7. **Transición a UI Principal**: Muestra la interfaz del wallet

## 📱 Uso de la Aplicación

### Pantalla Principal (Wallet)

- **Lista de Credenciales**: Muestra credenciales verificables
- **Tarjetas de Credencial**: Diseño similar a Google Pay/Apple Pay
- **Estados de Credencial**: Válida, Pendiente, Expirada
- **Navegación**: Botón para agregar nuevas credenciales

### Pantalla de Configuración

- **Estado de WasmEdge**: Indicador visual del runtime
- **Información del Runtime**: Versión, arquitectura, plataforma
- **Botones de Prueba**: Probar WasmEdge y mostrar información
- **Logs Detallados**: Historial de operaciones

## 🐛 Solución de Problemas

### WasmEdge no se detecta

```bash
# Verificar que los binarios existen
adb shell ls -la /data/local/tmp/wasmedge/

# Verificar permisos
adb shell ls -la /data/local/tmp/wasmedge/wasmedge

# Probar ejecución manual
adb shell /data/local/tmp/wasmedge/wasmedge --version
```

### Error de arquitectura

Si aparece el error `Cannot read property 'architecture' of null`:

1. Verificar que WasmEdge esté completamente inicializado
2. Revisar los logs en la pantalla de carga
3. Reiniciar la aplicación con `npx expo start --clear`

### Problemas de compilación

```bash
# Limpiar caché de Metro
npx expo start --clear

# Limpiar node_modules
rm -rf node_modules
npm install

# Limpiar caché de TypeScript
npx tsc --build --clean
```

## 📊 Logs y Monitoreo

La aplicación proporciona logs detallados para monitorear:

- **Inicialización de WasmEdge**
- **Detección de rutas**
- **Verificación de capacidades**
- **Ejecución de comandos CLI**
- **Comunicación con el runtime**

Los logs se muestran en:
- Consola del desarrollador
- Pantalla de carga
- Pantalla de configuración

## 🔮 Próximas Características

- [ ] Integración con blockchain real
- [ ] Soporte para múltiples tipos de credenciales
- [ ] Sincronización en la nube
- [ ] Autenticación biométrica
- [ ] Soporte para iOS

## 📄 Licencia

Este proyecto está bajo la licencia MIT. Ver `LICENSE` para más detalles.

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte técnico o preguntas:

- Crear un issue en GitHub
- Revisar la documentación de WasmEdge
- Consultar los logs de la aplicación

---

**Nota**: Esta aplicación requiere WasmEdge instalado en el dispositivo Android para funcionar correctamente.