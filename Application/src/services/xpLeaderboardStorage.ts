/**
 * Classement XP par campus - lié au Social pour l'aspect compétitif
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const LEADERBOARD_KEY = '@xp_leaderboard_v1';
const DEMO_NAMES_FR = ['Étudiant_1', 'Étudiant_2', 'Marie_L', 'Thomas_K', 'Léa_M', 'Hugo_D', 'Chloé_R', 'Lucas_B'];
const DEMO_NAMES_EN = ['Student_1', 'Student_2', 'Alex_M', 'Jordan_K', 'Sam_L', 'Taylor_D', 'Casey_R', 'Morgan_B'];
const DEMO_NAMES_ES = ['Estudiante_1', 'Estudiante_2', 'María_L', 'Carlos_K', 'Ana_M', 'Pablo_D', 'Laura_R', 'Diego_B'];
const DEMO_NAMES_ZH = ['学生_1', '学生_2', '李明', '王芳', '张伟', '刘洋', '陈静', '杨磊'];
const DEMO_NAMES_AR = ['طالب_1', 'طالب_2', 'أحمد_م', 'فاطمة_ك', 'محمد_ل', 'سارة_د', 'علي_ر', 'نور_ب'];

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  xp: number;
  campus: string;
  isCurrentUser?: boolean;
  rank?: number;
}

function getDemoEntries(campus: string, lang: 'fr' | 'en' | 'es' | 'zh' | 'ar'): LeaderboardEntry[] {
  const names = lang === 'en' ? DEMO_NAMES_EN : lang === 'es' ? DEMO_NAMES_ES : lang === 'zh' ? DEMO_NAMES_ZH : lang === 'ar' ? DEMO_NAMES_AR : DEMO_NAMES_FR;
  const baseXp = [4200, 3800, 3100, 2650, 2100, 1800, 1200, 850];
  return names.map((name, i) => ({
    id: `demo_${campus}_${i}`,
    displayName: name,
    xp: baseXp[i]! + Math.floor(Math.random() * 200),
    campus,
  }));
}

export async function getLeaderboardForCampus(
  campus: string,
  currentUserXp: number,
  currentUserName: string,
  lang: 'fr' | 'en' | 'es' | 'zh' | 'ar' = 'fr'
): Promise<LeaderboardEntry[]> {
  const demoEntries = getDemoEntries(campus, lang);
  const userEntry: LeaderboardEntry = {
    id: 'current_user',
    displayName: currentUserName,
    xp: currentUserXp,
    campus,
    isCurrentUser: true,
  };
  const all = [...demoEntries, userEntry].sort((a, b) => b.xp - a.xp);
  return all;
}

export async function getLeaderboardWithRank(
  campus: string,
  currentUserXp: number,
  currentUserName: string,
  lang: 'fr' | 'en' | 'es' | 'zh' | 'ar' = 'fr'
): Promise<{ entries: LeaderboardEntry[]; userRank: number }> {
  const raw = await getLeaderboardForCampus(campus, currentUserXp, currentUserName, lang);
  const entries = raw.map((e, i) => ({ ...e, rank: i + 1 }));
  const userIndex = raw.findIndex((e) => e.isCurrentUser);
  const userRank = userIndex >= 0 ? userIndex + 1 : raw.length + 1;
  return { entries, userRank };
}
