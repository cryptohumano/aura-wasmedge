#!/bin/bash

# Aura Wallet - Script de Configuración Automática
# Este script automatiza la instalación y configuración completa del proyecto

set -e  # Salir si hay algún error

echo "🚀 Aura Wallet - Configuración Automática"
echo "=========================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir mensajes con colores
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    print_error "No se encontró package.json. Ejecuta este script desde el directorio raíz del proyecto."
    exit 1
fi

print_status "Verificando prerrequisitos..."

# Verificar Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js no está instalado. Por favor instala Node.js 18+ desde https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js versión 18+ requerida. Versión actual: $(node --version)"
    exit 1
fi

print_success "Node.js $(node --version) encontrado"

# Verificar npm
if ! command -v npm &> /dev/null; then
    print_error "npm no está instalado"
    exit 1
fi

print_success "npm $(npm --version) encontrado"

# Verificar Expo CLI
if ! command -v npx &> /dev/null; then
    print_error "npx no está disponible"
    exit 1
fi

print_success "npx disponible"

# Verificar Android SDK (opcional)
if [ -z "$ANDROID_HOME" ]; then
    print_warning "ANDROID_HOME no está configurado. Necesario para desarrollo Android."
    print_warning "Instala Android Studio y configura ANDROID_HOME"
else
    print_success "Android SDK encontrado en $ANDROID_HOME"
fi

print_status "Instalando dependencias del proyecto..."

# Instalar dependencias
npm install

if [ $? -eq 0 ]; then
    print_success "Dependencias instaladas correctamente"
else
    print_error "Error instalando dependencias"
    exit 1
fi

print_status "Configurando TypeScript..."

# Verificar tsconfig.json
if [ ! -f "tsconfig.json" ]; then
    print_warning "tsconfig.json no encontrado, creando uno básico..."
    cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "esnext",
    "lib": ["es2017"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "jsx": "react-jsx"
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    "**/*.js",
    "**/*.jsx"
  ],
  "exclude": [
    "node_modules"
  ]
}
EOF
    print_success "tsconfig.json creado"
fi

print_status "Configurando Expo..."

# Verificar app.json
if [ ! -f "app.json" ]; then
    print_warning "app.json no encontrado, creando uno básico..."
    cat > app.json << EOF
{
  "expo": {
    "name": "Aura Wallet",
    "slug": "aura-wallet",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.aura.wallet"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
EOF
    print_success "app.json creado"
fi

print_status "Creando directorios necesarios..."

# Crear directorios si no existen
mkdir -p assets
mkdir -p android/app/src/main/assets
mkdir -p scripts

print_success "Directorios creados"

print_status "Configurando WasmEdge para Android..."

# Crear script de instalación de WasmEdge
cat > scripts/install-wasmedge-android.sh << 'EOF'
#!/bin/bash

# Script para instalar WasmEdge en dispositivo Android
# Requiere ADB configurado

set -e

echo "🔧 Instalando WasmEdge en dispositivo Android..."

# Verificar ADB
if ! command -v adb &> /dev/null; then
    echo "❌ ADB no encontrado. Instala Android SDK Platform Tools"
    exit 1
fi

# Verificar dispositivo conectado
if ! adb devices | grep -q "device$"; then
    echo "❌ No hay dispositivos Android conectados"
    echo "Conecta tu dispositivo y habilita la depuración USB"
    exit 1
fi

echo "📱 Dispositivo Android detectado"

# Crear directorio en el dispositivo
adb shell mkdir -p /data/local/tmp/wasmedge

# Nota: Los binarios de WasmEdge deben ser compilados previamente
echo "⚠️  Nota: Los binarios de WasmEdge deben ser compilados previamente"
echo "Sigue las instrucciones en README.md para compilar WasmEdge para Android"

# Verificar si los binarios existen localmente
if [ -f "wasmedge-android/wasmedge" ]; then
    echo "📦 Copiando binarios de WasmEdge..."
    adb push wasmedge-android/wasmedge /data/local/tmp/wasmedge/
    adb push wasmedge-android/wasmedge-tensorflow-lite /data/local/tmp/wasmedge/
    
    # Dar permisos de ejecución
    adb shell chmod +x /data/local/tmp/wasmedge/wasmedge
    adb shell chmod +x /data/local/tmp/wasmedge/wasmedge-tensorflow-lite
    
    echo "✅ WasmEdge instalado correctamente"
    
    # Verificar instalación
    echo "🔍 Verificando instalación..."
    adb shell /data/local/tmp/wasmedge/wasmedge --version
else
    echo "⚠️  Binarios de WasmEdge no encontrados en wasmedge-android/"
    echo "Compila WasmEdge para Android siguiendo las instrucciones del README"
fi
EOF

chmod +x scripts/install-wasmedge-android.sh
print_success "Script de instalación de WasmEdge creado"

print_status "Creando scripts de desarrollo..."

# Script para iniciar desarrollo
cat > scripts/dev.sh << 'EOF'
#!/bin/bash

echo "🚀 Iniciando Aura Wallet en modo desarrollo..."

# Limpiar caché
echo "🧹 Limpiando caché..."
npx expo start --clear
EOF

chmod +x scripts/dev.sh

# Script para build
cat > scripts/build.sh << 'EOF'
#!/bin/bash

echo "🏗️ Construyendo Aura Wallet..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Ejecuta este script desde el directorio raíz del proyecto"
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Limpiar caché
echo "🧹 Limpiando caché..."
npx expo start --clear --no-dev --minify
EOF

chmod +x scripts/build.sh

print_success "Scripts de desarrollo creados"

print_status "Creando archivos de configuración adicionales..."

# .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Expo
.expo/
dist/
web-build/

# Native
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# Debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store

# Temporary files
*.tmp
*.temp

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
node_modules/
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# WasmEdge binaries (se compilan localmente)
wasmedge-android/
wasmedge-ios/
EOF

print_success ".gitignore creado"

# .env.example
cat > .env.example << 'EOF'
# Aura Wallet Environment Variables
# Copia este archivo a .env y configura las variables necesarias

# WasmEdge Configuration
WASMEDGE_ANDROID_PATH=/data/local/tmp/wasmedge
WASMEDGE_VERSION=0.12.1

# App Configuration
APP_NAME=Aura Wallet
APP_VERSION=1.0.0

# Development
NODE_ENV=development
EXPO_DEBUG=true
EOF

print_success ".env.example creado"

print_status "Creando documentación de instalación..."

# Crear documentación de instalación rápida
cat > INSTALL.md << 'EOF'
# Instalación Rápida - Aura Wallet

## 🚀 Instalación Automática

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/aura-wallet.git
cd aura-wallet

# 2. Ejecutar script de configuración
chmod +x scripts/setup.sh
./scripts/setup.sh

# 3. Instalar WasmEdge en Android (opcional)
./scripts/install-wasmedge-android.sh

# 4. Iniciar desarrollo
./scripts/dev.sh
```

## 📱 Configuración Manual

### Prerrequisitos
- Node.js 18+
- npm o yarn
- Expo CLI
- Android Studio (para desarrollo Android)
- Dispositivo Android con depuración USB habilitada

### Pasos
1. `npm install`
2. `npx expo start`
3. Escanear QR con Expo Go

## 🔧 WasmEdge para Android

### Compilación
```bash
# Seguir instrucciones en README.md
# Compilar WasmEdge para Android ARM64
# Copiar binarios a wasmedge-android/
```

### Instalación
```bash
./scripts/install-wasmedge-android.sh
```

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

### Error: "WasmEdge not found"
- Verificar que WasmEdge esté instalado en el dispositivo
- Ejecutar `./scripts/install-wasmedge-android.sh`

### Error: "Metro bundler issues"
```bash
npx expo start --clear
# O
npx expo r -c
```
EOF

print_success "INSTALL.md creado"

print_status "Configuración completada! 🎉"

echo ""
echo "=========================================="
echo "✅ Aura Wallet configurado correctamente"
echo "=========================================="
echo ""
echo "📋 Próximos pasos:"
echo "1. Configura WasmEdge para Android (ver README.md)"
echo "2. Ejecuta: ./scripts/dev.sh"
echo "3. Escanea el QR con Expo Go"
echo ""
echo "📚 Documentación:"
echo "- README.md - Documentación completa"
echo "- INSTALL.md - Instalación rápida"
echo "- scripts/ - Scripts de automatización"
echo ""
echo "🔧 Scripts disponibles:"
echo "- ./scripts/setup.sh - Configuración inicial"
echo "- ./scripts/dev.sh - Modo desarrollo"
echo "- ./scripts/build.sh - Construcción"
echo "- ./scripts/install-wasmedge-android.sh - Instalar WasmEdge"
echo ""

print_success "¡Configuración completada! 🚀"
