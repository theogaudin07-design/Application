/**
 * Stockage des résumés personnalisés par leçon
 * L'utilisateur peut écrire son propre résumé sous chaque vidéo
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@lesson_summary_';

export async function getLessonSummary(lessonId: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(PREFIX + lessonId);
  } catch {
    return null;
  }
}

export async function saveLessonSummary(lessonId: string, summary: string): Promise<void> {
  await AsyncStorage.setItem(PREFIX + lessonId, summary);
}
