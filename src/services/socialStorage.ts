import AsyncStorage from '@react-native-async-storage/async-storage';

const SOCIAL_KEY = '@social_hub_data_v1';

export interface SocialPost {
  id: string;
  author: string;
  campus: string;
  content: string;
  createdAt: string;
  likes: number;
  isQuestion?: boolean;
}

export interface SocialHubData {
  selectedCampus?: string;
  posts: SocialPost[];
}

const DEFAULT_DATA: SocialHubData = { posts: [] };

export async function loadSocialHubData(): Promise<SocialHubData> {
  try {
    const raw = await AsyncStorage.getItem(SOCIAL_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as SocialHubData;
    return { ...DEFAULT_DATA, ...parsed, posts: parsed.posts ?? [] };
  } catch {
    return DEFAULT_DATA;
  }
}

export async function saveSocialHubData(data: SocialHubData): Promise<void> {
  await AsyncStorage.setItem(SOCIAL_KEY, JSON.stringify(data));
}

export async function setSelectedCampus(campus: string): Promise<void> {
  const data = await loadSocialHubData();
  await saveSocialHubData({ ...data, selectedCampus: campus });
}

export async function addSocialPost(input: Omit<SocialPost, 'id' | 'createdAt' | 'likes'>): Promise<SocialPost> {
  const data = await loadSocialHubData();
  const post: SocialPost = {
    ...input,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    createdAt: new Date().toISOString(),
    likes: 0,
  };
  const next = { ...data, posts: [post, ...data.posts].slice(0, 300) };
  await saveSocialHubData(next);
  return post;
}

export async function toggleLike(postId: string): Promise<void> {
  const data = await loadSocialHubData();
  const posts = data.posts.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p));
  await saveSocialHubData({ ...data, posts });
}
