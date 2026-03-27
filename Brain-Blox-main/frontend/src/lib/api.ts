import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Get backend URL from environment or constants
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

export const getUserId = async () => {
  let userId = await AsyncStorage.getItem('user_id');
  if (!userId) {
    userId = Math.random().toString(36).substring(7) + Date.now().toString(36);
    await AsyncStorage.setItem('user_id', userId);
  }
  return userId;
};

export const submitScore = async (score: number, themeId: string = 'default') => {
  try {
    const userId = await getUserId();
    const response = await fetch(`${BACKEND_URL}/api/score`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: userId,
        username: `Player_${userId.substring(0, 4)}`, // Placeholder name
        score: score,
        theme_id: themeId,
      }),
    });
    
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to submit score:', error);
    // Silent fail for MVP offline
  }
};

export const getLeaderboard = async () => {
    try {
        const response = await fetch(`${BACKEND_URL}/api/leaderboard`);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch leaderboard', error);
        return [];
    }
}
