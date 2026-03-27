// Score submission - silent fail when backend unavailable (offline mode)
export const submitScore = async (_score: number, _themeId: string = 'default'): Promise<void> => {
  try {
    // Optionnel : envoyer au backend si configuré
    // const response = await fetch(...);
  } catch {
    // Mode hors-ligne : on ignore
  }
};
