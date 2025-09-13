# Aura Wallet - Makefile para comandos rápidos

.PHONY: help install dev build clean test lint setup wasmedge docker

# Variables
NODE_VERSION := 18
EXPO_PORT := 8081

# Colores
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Mostrar ayuda
	@echo "$(GREEN)Aura Wallet - Comandos Disponibles$(NC)"
	@echo "=================================="
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Instalar dependencias
	@echo "$(GREEN)Instalando dependencias...$(NC)"
	npm install
	@echo "$(GREEN)✅ Dependencias instaladas$(NC)"

setup: ## Configuración inicial completa
	@echo "$(GREEN)Configuración inicial...$(NC)"
	chmod +x scripts/setup.sh
	./scripts/setup.sh
	@echo "$(GREEN)✅ Configuración completada$(NC)"

dev: ## Iniciar modo desarrollo
	@echo "$(GREEN)Iniciando modo desarrollo...$(NC)"
	npx expo start --clear

dev-android: ## Iniciar en Android
	@echo "$(GREEN)Iniciando en Android...$(NC)"
	npx expo start --android

dev-ios: ## Iniciar en iOS
	@echo "$(GREEN)Iniciando en iOS...$(NC)"
	npx expo start --ios

dev-web: ## Iniciar en Web
	@echo "$(GREEN)Iniciando en Web...$(NC)"
	npx expo start --web

build: ## Construir aplicación
	@echo "$(GREEN)Construyendo aplicación...$(NC)"
	npx expo export --platform android --output-dir dist/android
	npx expo export --platform ios --output-dir dist/ios
	@echo "$(GREEN)✅ Build completado$(NC)"

build-android: ## Construir solo Android
	@echo "$(GREEN)Construyendo Android...$(NC)"
	npx expo export --platform android --output-dir dist/android
	@echo "$(GREEN)✅ Build Android completado$(NC)"

build-ios: ## Construir solo iOS
	@echo "$(GREEN)Construyendo iOS...$(NC)"
	npx expo export --platform ios --output-dir dist/ios
	@echo "$(GREEN)✅ Build iOS completado$(NC)"

test: ## Ejecutar tests
	@echo "$(GREEN)Ejecutando tests...$(NC)"
	npx jest

lint: ## Ejecutar linting
	@echo "$(GREEN)Ejecutando linting...$(NC)"
	npx eslint . --ext .ts,.tsx

lint-fix: ## Arreglar problemas de linting
	@echo "$(GREEN)Arreglando linting...$(NC)"
	npx eslint . --ext .ts,.tsx --fix

type-check: ## Verificar tipos TypeScript
	@echo "$(GREEN)Verificando tipos...$(NC)"
	npx tsc --noEmit

clean: ## Limpiar archivos generados
	@echo "$(GREEN)Limpiando archivos...$(NC)"
	rm -rf node_modules
	rm -rf .expo
	rm -rf dist
	rm -rf build
	npm cache clean --force
	@echo "$(GREEN)✅ Limpieza completada$(NC)"

clean-cache: ## Limpiar solo caché
	@echo "$(GREEN)Limpiando caché...$(NC)"
	rm -rf .expo
	npx expo start --clear

wasmedge: ## Compilar WasmEdge para Android
	@echo "$(GREEN)Compilando WasmEdge para Android...$(NC)"
	@if [ ! -d "wasmedge-build" ]; then mkdir -p wasmedge-build; fi
	cd wasmedge-build && \
	git clone https://github.com/WasmEdge/WasmEdge.git && \
	cd WasmEdge && \
	mkdir build && cd build && \
	cmake .. \
		-DCMAKE_TOOLCHAIN_FILE=$$ANDROID_NDK/build/cmake/android.toolchain.cmake \
		-DANDROID_ABI=arm64-v8a \
		-DANDROID_PLATFORM=android-21 \
		-DCMAKE_BUILD_TYPE=Release \
		-DWASMEDGE_BUILD_AOT_RUNTIME=ON \
		-DWASMEDGE_BUILD_SHARED_LIB=ON && \
	make -j$$(nproc)
	@echo "$(GREEN)✅ WasmEdge compilado$(NC)"

wasmedge-install: ## Instalar WasmEdge en dispositivo Android
	@echo "$(GREEN)Instalando WasmEdge en Android...$(NC)"
	chmod +x scripts/install-wasmedge-android.sh
	./scripts/install-wasmedge-android.sh

docker: ## Construir imagen Docker
	@echo "$(GREEN)Construyendo imagen Docker...$(NC)"
	docker build -t aura-wallet .

docker-run: ## Ejecutar en Docker
	@echo "$(GREEN)Ejecutando en Docker...$(NC)"
	docker run -p $(EXPO_PORT):$(EXPO_PORT) -v $(PWD):/app aura-wallet

docker-compose: ## Ejecutar con Docker Compose
	@echo "$(GREEN)Ejecutando con Docker Compose...$(NC)"
	docker-compose up

docker-compose-build: ## Construir y ejecutar con Docker Compose
	@echo "$(GREEN)Construyendo y ejecutando con Docker Compose...$(NC)"
	docker-compose up --build

check-env: ## Verificar entorno de desarrollo
	@echo "$(GREEN)Verificando entorno...$(NC)"
	@echo "Node.js: $$(node --version 2>/dev/null || echo 'No instalado')"
	@echo "npm: $$(npm --version 2>/dev/null || echo 'No instalado')"
	@echo "Expo CLI: $$(npx expo --version 2>/dev/null || echo 'No instalado')"
	@echo "Android SDK: $$(echo $$ANDROID_HOME 2>/dev/null || echo 'No configurado')"
	@echo "ADB: $$(adb version 2>/dev/null || echo 'No instalado')"

update: ## Actualizar dependencias
	@echo "$(GREEN)Actualizando dependencias...$(NC)"
	npm update
	npx expo install --fix
	@echo "$(GREEN)✅ Dependencias actualizadas$(NC)"

logs: ## Ver logs de la aplicación
	@echo "$(GREEN)Mostrando logs...$(NC)"
	npx expo logs

reset: ## Reset completo (limpiar + instalar + configurar)
	@echo "$(GREEN)Reset completo...$(NC)"
	$(MAKE) clean
	$(MAKE) install
	$(MAKE) setup
	@echo "$(GREEN)✅ Reset completado$(NC)"

# Comando por defecto
.DEFAULT_GOAL := help
