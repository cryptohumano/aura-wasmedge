// Tipos para la aplicación Aura Wallet

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  status: 'Válida' | 'Pendiente' | 'Expirada' | 'Revocada';
  color: string;
  issueDate?: string;
  expiryDate?: string;
  type: 'ID' | 'License' | 'Certificate' | 'Other';
}

export interface WasmEdgeLog {
  timestamp: string;
  message: string;
  level: 'info' | 'warn' | 'error' | 'success';
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  verified: boolean;
}

export interface WalletSettings {
  biometricAuth: boolean;
  pinEnabled: boolean;
  cloudSync: boolean;
  dataSharing: boolean;
  wasmEdgeEnabled: boolean;
}
