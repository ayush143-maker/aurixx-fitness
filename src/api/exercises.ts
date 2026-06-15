import { supabase } from "@/lib/supabase";
import { Exercise, ExerciseCategory } from "@/types/database.types";

export async function getExercises(category?: ExerciseCategory): Promise<Exercise[]> {
  let query = supabase.from("exercises").select("*").order("name", { ascending: true });
  if (category) {
    query = query.eq("category", category);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Exercise[];
}

export async function searchExercises(query: string): Promise<Exercise[]> {
  const { data, error } = await supabase
    .from("exercises")
    .select("*")
    .ilike("name", `%${query}%`)
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data as Exercise[];
}

export async function getExerciseById(id: string): Promise<Exercise> {
  const { data, error } = await supabase.from("exercises").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  return data as Exercise;
}

export async function createCustomExercise(
  userId: string,
  exercise: {
    name: string;
    category: ExerciseCategory;
    equipment?: string;
    muscle_groups: string[];
    instructions?: string;
  }
): Promise<Exercise> {
  const { data, error } = await supabase
    .from("exercises")
    .insert({ ...exercise, is_custom: true, created_by: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Exercise;
}

/**
 * Returns exercise history (sets logged across all sessions) for a single exercise,
 * used to render a per-exercise progress chart.
 */
export async function getExerciseHistory(
  userId: string,
  exerciseId: string,
  limit = 20
): Promise<Array<{ date: string; maxWeight: number; totalVolume: number }>> {
  const { data, error } = await supabase
    .from("workout_sets")
    .select("weight, reps, completed_at, session:workout_sessions!inner(user_id, completed_at)")
    .eq("exercise_id", exerciseId)
    .eq("session.user_id", userId)
    .not("session.completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(limit * 10);
  if (error) throw new Error(error.message);

  const rows = data as unknown as Array<{ weight: number; reps: number; completed_at: string }>;

  const byDate = new Map<string, { maxWeight: number; totalVolume: number }>();
  for (const row of rows) {
    const date = row.completed_at.split("T")[0];
    const existing = byDate.get(date) ?? { maxWeight: 0, totalVolume: 0 };
    existing.maxWeight = Math.max(existing.maxWeight, row.weight);
    existing.totalVolume += row.weight * row.reps;
    byDate.set(date, existing);
  }

  return Array.from(byDate.entries())
    .map(([date, vals]) => ({ date, ...vals }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-limit);
}
