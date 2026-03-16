import AsyncStorage from '@react-native-async-storage/async-storage';

const SCORE_KEY = 'high_score';

export const saveHighScore = async (score: number) => {
    try {
        const currentHigh = await getHighScore();
        if (score > currentHigh) {
            await AsyncStorage.setItem(SCORE_KEY, score.toString());
            return score;
        }
        return currentHigh;
    } catch (e) {
        console.error('Failed to save high score', e);
        return 0;
    }
};

export const getHighScore = async () => {
    try {
        const score = await AsyncStorage.getItem(SCORE_KEY);
        return score ? parseInt(score, 10) : 0;
    } catch (e) {
        console.error('Failed to get high score', e);
        return 0;
    }
};
