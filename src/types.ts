export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface UserGoals {
  steps: number;
  calories: number;
  sleepHours: number;
  water: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  goals: UserGoals;
  subscriptionStatus: 'free' | 'pro';
  trialStartDate: string; // ISO date string
  points: number;
  isAdmin?: boolean;
}

export interface StepLog {
  id?: string;
  userId: string;
  date: string;
  count: number;
  distanceKm: number;
  caloriesBurned: number;
}

export interface FoodItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodLog {
  id?: string;
  userId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodItems: FoodItem[];
  waterIntakeMl: number;
}

export interface SleepLog {
  id?: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  quality: number;
}
