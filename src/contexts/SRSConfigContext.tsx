/**
 * Contexte config SRS - intervalles personnalisables
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loadSRSConfig, saveSRSConfig, DEFAULT_SRS_CONFIG, type SRSConfig } from '../services/srsConfig';

interface SRSConfigContextType {
  config: SRSConfig;
  isLoading: boolean;
  updateConfig: (partial: Partial<SRSConfig>) => Promise<void>;
}

const SRSConfigContext = createContext<SRSConfigContextType | undefined>(undefined);

export function SRSConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SRSConfig>(DEFAULT_SRS_CONFIG);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    const c = await loadSRSConfig();
    setConfig(c);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateConfig = useCallback(async (partial: Partial<SRSConfig>) => {
    const next = { ...config, ...partial };
    await saveSRSConfig(next);
    setConfig(next);
  }, [config]);

  return (
    <SRSConfigContext.Provider value={{ config, isLoading, updateConfig }}>
      {children}
    </SRSConfigContext.Provider>
  );
}

export function useSRSConfig() {
  const context = useContext(SRSConfigContext);
  if (context === undefined) {
    throw new Error('useSRSConfig must be used within SRSConfigProvider');
  }
  return context;
}

export function useSRSConfigOptional(): SRSConfigContextType | undefined {
  return useContext(SRSConfigContext);
}
