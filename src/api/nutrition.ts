import { supabase } from "@/lib/supabase";
import { FoodItem, NutritionLog, WaterLog } from "@/types/database.types";

export async function getFoodItems(searchQuery?: string): Promise<FoodItem[]> {
  let query = supabase.from("food_items").select("*").order("name", { ascending: true });
  if (searchQuery) {
    query = query.ilike("name", `%${searchQuery}%`);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as FoodItem[];
}

export async function createCustomFood(
  userId: string,
  food: {
    name: string;
    calories_per_unit: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    unit_label: string;
  }
): Promise<FoodItem> {
  const { data, error } = await supabase
    .from("food_items")
    .insert({ ...food, is_custom: true, created_by: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as FoodItem;
}

export async function getNutritionLogsForDate(userId: string, date: string): Promise<NutritionLog[]> {
  const { data, error } = await supabase
    .from("nutrition_logs")
    .select("*, food:food_items(*)")
    .eq("user_id", userId)
    .eq("logged_at", date)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data as unknown as NutritionLog[];
}

export async function addNutritionLog(
  userId: string,
  foodId: string,
  quantity: number,
  mealType: NutritionLog["meal_type"],
  date: string
): Promise<NutritionLog> {
  const { data, error } = await supabase
    .from("nutrition_logs")
    .insert({ user_id: userId, food_id: foodId, quantity, meal_type: mealType, logged_at: date })
    .select("*, food:food_items(*)")
    .single();
  if (error) throw new Error(error.message);
  return data as unknown as NutritionLog;
}

export async function deleteNutritionLog(id: string): Promise<void> {
  const { error } = await supabase.from("nutrition_logs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getWaterLogsForDate(userId: string, date: string): Promise<WaterLog[]> {
  const { data, error } = await supabase
    .from("water_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("logged_at", date)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data as WaterLog[];
}

export async function addWaterLog(userId: string, amountMl: number, date: string): Promise<WaterLog> {
  const { data, error } = await supabase
    .from("water_logs")
    .insert({ user_id: userId, amount_ml: amountMl, logged_at: date })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WaterLog;
}

export async function deleteWaterLog(id: string): Promise<void> {
  const { error } = await supabase.from("water_logs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export interface DailyNutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

export function calculateNutritionTotals(logs: NutritionLog[], waterLogs: WaterLog[]): DailyNutritionTotals {
  const totals = logs.reduce(
    (acc, log) => {
      const food = log.food;
      if (!food) return acc;
      acc.calories += food.calories_per_unit * log.quantity;
      acc.protein += food.protein_g * log.quantity;
      acc.carbs += food.carbs_g * log.quantity;
      acc.fat += food.fat_g * log.quantity;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const water = waterLogs.reduce((sum, log) => sum + log.amount_ml, 0);
  return { ...totals, water };
}
