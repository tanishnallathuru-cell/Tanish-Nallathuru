import { doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const POINTS_CONFIG = {
  STEPS_PER_POINT: 1000,
  FOOD_LOG_POINTS: 10,
  SLEEP_HOUR_POINTS: 5,
  WATER_ML_POINTS: 1, // 1 point per 100ml maybe?
};

export async function updateUserPoints(userId: string, points: number) {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      points: increment(points)
    });
  } catch (error) {
    console.error('Error updating points:', error);
  }
}

/**
 * Recalculates points based on a new log entry.
 * Note: For simplicity, we just add points for the action of logging.
 * In a real app, you might want to prevent double-counting or use total stats.
 */
export async function grantPointsForAction(userId: string, type: 'steps' | 'food' | 'sleep' | 'water', value?: number) {
  let pointsToAdd = 0;
  
  switch (type) {
    case 'food':
      pointsToAdd = POINTS_CONFIG.FOOD_LOG_POINTS;
      break;
    case 'sleep':
      // value is hours
      if (value) pointsToAdd = Math.floor(value * POINTS_CONFIG.SLEEP_HOUR_POINTS);
      break;
    case 'steps':
      // value is steps
      if (value) pointsToAdd = Math.floor(value / POINTS_CONFIG.STEPS_PER_POINT);
      break;
    case 'water':
      // value is ml
      if (value) pointsToAdd = Math.floor(value / 100);
      break;
  }

  if (pointsToAdd > 0) {
    await updateUserPoints(userId, pointsToAdd);
  }
}
