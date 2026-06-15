export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | null;
  height_cm: number | null;
  activity_level: "sedentary" | "light" | "moderate" | "active" | "very_active" | null;
  avatar_url: string | null;
  xp: number;
  level: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  goal_type: "weight_loss" | "weight_gain" | "muscle_gain" | "maintenance";
  start_value: number | null;
  target_value: number;
  current_value: number | null;
  unit: string;
  deadline: string | null;
  status: "active" | "completed" | "abandoned";
  created_at: string;
}

export type ExerciseCategory =
  | "chest"
  | "back"
  | "legs"
  | "shoulders"
  | "arms"
  | "core"
  | "cardio"
  | "full_body";

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  equipment: string | null;
  muscle_groups: string[];
  instructions: string | null;
  is_custom: boolean;
  created_by: string | null;
  created_at: string;
}

export interface WorkoutPlan {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutPlanExercise {
  id: string;
  plan_id: string;
  exercise_id: string;
  order_index: number;
  target_sets: number;
  target_reps: number;
  target_weight: number | null;
  exercise?: Exercise;
}

export interface WorkoutSession {
  id: string;
  user_id: string;
  plan_id: string | null;
  name: string;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
  calories_burned: number | null;
  notes: string | null;
}

export interface WorkoutSet {
  id: string;
  session_id: string;
  exercise_id: string;
  set_number: number;
  reps: number;
  weight: number;
  is_warmup: boolean;
  completed_at: string;
  exercise?: Exercise;
}

export interface PersonalRecord {
  id: string;
  user_id: string;
  exercise_id: string;
  record_type: "max_weight" | "max_reps" | "max_volume";
  value: number;
  achieved_at: string;
  session_id: string | null;
  exercise?: Exercise;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  logged_at: string;
  notes: string | null;
}

export interface BodyMeasurement {
  id: string;
  user_id: string;
  logged_at: string;
  chest_cm: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  bicep_cm: number | null;
  thigh_cm: number | null;
}

export interface FoodItem {
  id: string;
  name: string;
  calories_per_unit: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  unit_label: string;
  is_custom: boolean;
  created_by: string | null;
  created_at: string;
}

export interface NutritionLog {
  id: string;
  user_id: string;
  food_id: string;
  quantity: number;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
  logged_at: string;
  created_at: string;
  food?: FoodItem;
}

export interface WaterLog {
  id: string;
  user_id: string;
  amount_ml: number;
  logged_at: string;
  created_at: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  criteria: Json;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export interface Quest {
  id: string;
  code: string;
  title: string;
  description: string;
  xp_reward: number;
  criteria: Json;
}

export interface UserQuest {
  id: string;
  user_id: string;
  quest_id: string;
  assigned_date: string;
  progress: number;
  target: number;
  completed: boolean;
  completed_at: string | null;
  quest?: Quest;
}

export interface XpTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  created_at: string;
}
