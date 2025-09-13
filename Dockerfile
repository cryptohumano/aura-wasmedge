# Aura Wallet - Dockerfile para desarrollo
FROM node:18-alpine

# Instalar dependencias del sistema
RUN apk add --no-cache \
    git \
    bash \
    curl \
    wget \
    unzip \
    openjdk11-jre \
    android-tools \
    cmake \
    make \
    gcc \
    g++ \
    python3 \
    py3-pip

# Configurar variables de entorno
ENV ANDROID_HOME=/opt/android-sdk
ENV PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
ENV JAVA_HOME=/usr/lib/jvm/java-11-openjdk

# Instalar Android SDK
RUN mkdir -p $ANDROID_HOME && \
    cd $ANDROID_HOME && \
    wget -q https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip && \
    unzip commandlinetools-linux-9477386_latest.zip && \
    rm commandlinetools-latest.zip && \
    mkdir -p $ANDROID_HOME/cmdline-tools/latest && \
    mv cmdline-tools/* $ANDROID_HOME/cmdline-tools/latest/ && \
    rmdir cmdline-tools

# Aceptar licencias de Android
RUN yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses

# Instalar componentes de Android SDK
RUN $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager \
    "platform-tools" \
    "platforms;android-33" \
    "build-tools;33.0.0" \
    "ndk;25.1.8937393"

# Instalar Expo CLI globalmente
RUN npm install -g @expo/cli

# Crear directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
COPY tsconfig.json ./
COPY babel.config.js ./
COPY app.json ./

# Instalar dependencias
RUN npm install

# Copiar código fuente
COPY . .

# Crear directorios necesarios
RUN mkdir -p assets android/app/src/main/assets scripts

# Hacer scripts ejecutables
RUN chmod +x scripts/*.sh

# Exponer puerto de Expo
EXPOSE 8081 19000 19001 19002

# Comando por defecto
CMD ["npm", "start"]
