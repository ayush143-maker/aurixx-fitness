import { Profile } from "@/types/database.types";

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9
};

/**
 * Mifflin-St Jeor BMR calculation.
 */
export function calculateBMR(weightKg: number, heightCm: number, age: number, gender: string | null): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return base + 5;
  if (gender === "female") return base - 161;
  return base - 78; // average offset for "other"
}

export function calculateTDEE(bmr: number, activityLevel: string | null): number {
  const multiplier = activityLevel ? ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2 : 1.2;
  return Math.round(bmr * multiplier);
}

export function getAgeFromDOB(dob: string | null): number {
  if (!dob) return 25;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function estimateDailyCalorieGoal(profile: Profile, currentWeightKg: number | null): number {
  const weight = currentWeightKg ?? 70;
  const height = profile.height_cm ?? 170;
  const age = getAgeFromDOB(profile.date_of_birth);
  const bmr = calculateBMR(weight, height, age, profile.gender);
  return calculateTDEE(bmr, profile.activity_level);
}

export function estimateMacroGoals(calorieGoal: number): { protein: number; carbs: number; fat: number } {
  // 30% protein, 40% carbs, 30% fat
  const protein = Math.round((calorieGoal * 0.3) / 4);
  const carbs = Math.round((calorieGoal * 0.4) / 4);
  const fat = Math.round((calorieGoal * 0.3) / 9);
  return { protein, carbs, fat };
}

/**
 * Estimate calories burned for a workout session based on duration and a
 * moderate-intensity MET value, scaled by body weight.
 */
export function estimateCaloriesBurned(durationSeconds: number, weightKg: number, metValue = 6): number {
  const hours = durationSeconds / 3600;
  return Math.round(metValue * weightKg * hours);
}
