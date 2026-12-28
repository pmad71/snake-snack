import { Platform } from 'react-native';
import { LeaderboardEntry, GameMode, Difficulty } from '../types';

export const SERVER_URL = 'https://snake.labmode.pl';
const API_URL = `${SERVER_URL}/snakemultiplayer/wynik`;

// The server blocks clients that send no User-Agent, so always send our own
const APP_VERSION = '1.2.0';
export const USER_AGENT = `SnakeMultiplayer/${APP_VERSION} (${Platform.OS === 'ios' ? 'iOS' : 'Android'})`;

export const fetchLeaderboard = async (
  mode?: GameMode | null,
  difficulty?: Difficulty | null
): Promise<LeaderboardEntry[]> => {
  try {
    const params = new URLSearchParams();
    if (mode) params.append('mode', mode);
    if (difficulty) params.append('difficulty', difficulty);

    const url = params.toString() ? `${API_URL}?${params}` : API_URL;
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    return data.scores || [];
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
};

export const submitScore = async (
  nickname: string,
  score: number,
  mode: GameMode,
  difficulty: Difficulty
): Promise<{ success: boolean; position?: number; error?: string }> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
      body: JSON.stringify({ nickname, score, mode, difficulty }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error || 'Unknown error' };
    }

    return await response.json();
  } catch (error) {
    console.error('Error submitting score:', error);
    return { success: false, error: 'Network error' };
  }
};
