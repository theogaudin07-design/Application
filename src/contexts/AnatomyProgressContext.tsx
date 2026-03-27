/**
 * Progression anatomie - Régions débloquées, structures découvertes, XP gagné
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGamification } from './GamificationContext';
import { ANATOMY_REGIONS, type AnatomyRegion, type AnatomyStructure } from '../data/anatomyRegions';

const DISCOVERED_KEY = '@anatomy_discovered';

interface AnatomyProgressState {
  discoveredStructureIds: string[];
}

interface AnatomyProgressContextType extends AnatomyProgressState {
  isRegionUnlocked: (regionId: string) => boolean;
  isStructureDiscovered: (structureId: string) => boolean;
  discoverStructure: (regionId: string, structureId: string) => Promise<number>;
  getUnlockedRegions: () => AnatomyRegion[];
  getLockedRegions: (userTotalXp: number) => AnatomyRegion[];
}

const AnatomyProgressContext = createContext<AnatomyProgressContextType | undefined>(undefined);

export function AnatomyProgressProvider({ children }: { children: React.ReactNode }) {
  const { totalXp, addXp } = useGamification();
  const [state, setState] = useState<AnatomyProgressState>({
    discoveredStructureIds: [],
  });

  const load = useCallback(async () => {
    try {
      const discoveredRaw = await AsyncStorage.getItem(DISCOVERED_KEY);
      const discovered = discoveredRaw ? JSON.parse(discoveredRaw) : [];
      setState({ discoveredStructureIds: discovered });
    } catch {
      setState({ discoveredStructureIds: [] });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isRegionUnlocked = useCallback(
    (regionId: string) => {
      const region = ANATOMY_REGIONS.find((r) => r.id === regionId);
      return region ? totalXp >= region.xpRequired : false;
    },
    [totalXp]
  );

  const isStructureDiscovered = useCallback(
    (structureId: string) => state.discoveredStructureIds.includes(structureId),
    [state.discoveredStructureIds]
  );

  const discoverStructure = useCallback(
    async (regionId: string, structureId: string): Promise<number> => {
      if (state.discoveredStructureIds.includes(structureId)) return 0;
      const region = ANATOMY_REGIONS.find((r) => r.id === regionId);
      const structure = region?.structures.find((s) => s.id === structureId);
      if (!structure) return 0;

      const xp = structure.xpReward;
      const newDiscovered = [...state.discoveredStructureIds, structureId];
      await AsyncStorage.setItem(DISCOVERED_KEY, JSON.stringify(newDiscovered));
      setState({ discoveredStructureIds: newDiscovered });
      await addXp(xp);
      return xp;
    },
    [state.discoveredStructureIds, addXp]
  );

  const getUnlockedRegions = useCallback(() => {
    return ANATOMY_REGIONS.filter((r) => isRegionUnlocked(r.id)).sort((a, b) => a.order - b.order);
  }, [isRegionUnlocked]);

  const getLockedRegions = useCallback(
    (userTotalXp: number) => {
      return ANATOMY_REGIONS.filter((r) => userTotalXp < r.xpRequired).sort((a, b) => a.order - b.order);
    },
    []
  );

  return (
    <AnatomyProgressContext.Provider
      value={{
        ...state,
        isRegionUnlocked,
        isStructureDiscovered,
        discoverStructure,
        getUnlockedRegions,
        getLockedRegions,
      }}
    >
      {children}
    </AnatomyProgressContext.Provider>
  );
}

export function useAnatomyProgress() {
  const ctx = useContext(AnatomyProgressContext);
  if (!ctx) throw new Error('useAnatomyProgress must be used within AnatomyProgressProvider');
  return ctx;
}
