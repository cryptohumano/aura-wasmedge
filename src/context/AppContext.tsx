import React, { createContext, useContext, useState, ReactNode } from 'react';
import { WasmEdgeService } from '../services/WasmEdgeService';

interface AppContextType {
  isWasmEdgeReady: boolean;
  setIsWasmEdgeReady: (ready: boolean) => void;
  wasmEdgeService: WasmEdgeService;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [isWasmEdgeReady, setIsWasmEdgeReady] = useState(false);
  const wasmEdgeService = WasmEdgeService.getInstance();

  // Inicializar WasmEdge cuando se monta el contexto
  React.useEffect(() => {
    const initializeWasmEdge = async () => {
      try {
        console.log('🚀 [AppContext] Inicializando WasmEdge...');
        const result = await wasmEdgeService.initialize();
        if (result.success) {
          console.log('✅ [AppContext] WasmEdge inicializado correctamente');
          setIsWasmEdgeReady(true);
        } else {
          console.error('❌ [AppContext] Error inicializando WasmEdge:', result.error);
        }
      } catch (error) {
        console.error('❌ [AppContext] Error en inicialización:', error);
      }
    };

    initializeWasmEdge();
  }, [wasmEdgeService]);

  return (
    <AppContext.Provider value={{
      isWasmEdgeReady,
      setIsWasmEdgeReady,
      wasmEdgeService,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
