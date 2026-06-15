import { supabase } from "@/lib/supabase";
import {
  PersonalRecord,
  WorkoutPlan,
  WorkoutPlanExercise,
  WorkoutSession,
  WorkoutSet
} from "@/types/database.types";

export async function getWorkoutPlans(userId: string): Promise<WorkoutPlan[]> {
  const { data, error } = await supabase
    .from("workout_plans")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as WorkoutPlan[];
}

export async function getWorkoutPlanDetail(
  planId: string
): Promise<{ plan: WorkoutPlan; exercises: WorkoutPlanExercise[] }> {
  const { data: plan, error: planError } = await supabase
    .from("workout_plans")
    .select("*")
    .eq("id", planId)
    .single();
  if (planError) throw new Error(planError.message);

  const { data: exercises, error: exError } = await supabase
    .from("workout_plan_exercises")
    .select("*, exercise:exercises(*)")
    .eq("plan_id", planId)
    .order("order_index", { ascending: true });
  if (exError) throw new Error(exError.message);

  return { plan: plan as WorkoutPlan, exercises: exercises as unknown as WorkoutPlanExercise[] };
}

export async function createWorkoutPlan(
  userId: string,
  name: string,
  description: string | undefined
): Promise<WorkoutPlan> {
  const { data, error } = await supabase
    .from("workout_plans")
    .insert({ user_id: userId, name, description: description ?? null })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WorkoutPlan;
}

export async function updateWorkoutPlan(
  planId: string,
  updates: { name?: string; description?: string | null }
): Promise<WorkoutPlan> {
  const { data, error } = await supabase
    .from("workout_plans")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", planId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WorkoutPlan;
}

export async function deleteWorkoutPlan(planId: string): Promise<void> {
  const { error } = await supabase.from("workout_plans").delete().eq("id", planId);
  if (error) throw new Error(error.message);
}

export async function addExerciseToPlan(
  planId: string,
  exerciseId: string,
  orderIndex: number,
  targetSets: number,
  targetReps: number,
  targetWeight: number | null
): Promise<WorkoutPlanExercise> {
  const { data, error } = await supabase
    .from("workout_plan_exercises")
    .insert({
      plan_id: planId,
      exercise_id: exerciseId,
      order_index: orderIndex,
      target_sets: targetSets,
      target_reps: targetReps,
      target_weight: targetWeight
    })
    .select("*, exercise:exercises(*)")
    .single();
  if (error) throw new Error(error.message);
  return data as unknown as WorkoutPlanExercise;
}

export async function removeExerciseFromPlan(planExerciseId: string): Promise<void> {
  const { error } = await supabase.from("workout_plan_exercises").delete().eq("id", planExerciseId);
  if (error) throw new Error(error.message);
}

export async function createWorkoutSession(
  userId: string,
  planId: string | null,
  name: string
): Promise<WorkoutSession> {
  const { data, error } = await supabase
    .from("workout_sessions")
    .insert({ user_id: userId, plan_id: planId, name, started_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WorkoutSession;
}

export async function completeWorkoutSession(
  sessionId: string,
  durationSeconds: number,
  caloriesBurned: number,
  notes?: string
): Promise<WorkoutSession> {
  const { data, error } = await supabase
    .from("workout_sessions")
    .update({
      completed_at: new Date().toISOString(),
      duration_seconds: durationSeconds,
      calories_burned: caloriesBurned,
      notes: notes ?? null
    })
    .eq("id", sessionId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WorkoutSession;
}

export async function deleteWorkoutSession(sessionId: string): Promise<void> {
  const { error } = await supabase.from("workout_sessions").delete().eq("id", sessionId);
  if (error) throw new Error(error.message);
}

export async function insertWorkoutSets(
  sets: Array<{
    session_id: string;
    exercise_id: string;
    set_number: number;
    reps: number;
    weight: number;
    is_warmup: boolean;
  }>
): Promise<WorkoutSet[]> {
  if (sets.length === 0) return [];
  const { data, error } = await supabase.from("workout_sets").insert(sets).select();
  if (error) throw new Error(error.message);
  return data as WorkoutSet[];
}

export async function getWorkoutHistory(userId: string, limit = 50): Promise<WorkoutSession[]> {
  const { data, error } = await supabase
    .from("workout_sessions")
    .select("*")
    .eq("user_id", userId)
    .not("completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data as WorkoutSession[];
}

export async function getSessionSets(sessionId: string): Promise<WorkoutSet[]> {
  const { data, error } = await supabase
    .from("workout_sets")
    .select("*, exercise:exercises(*)")
    .eq("session_id", sessionId)
    .order("set_number", { ascending: true });
  if (error) throw new Error(error.message);
  return data as unknown as WorkoutSet[];
}

export async function getPersonalRecords(userId: string): Promise<PersonalRecord[]> {
  const { data, error } = await supabase
    .from("personal_records")
    .select("*, exercise:exercises(*)")
    .eq("user_id", userId)
    .order("achieved_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as unknown as PersonalRecord[];
}

/**
 * Upserts a personal record if the new value beats the existing one.
 * Returns true if a new record was set.
 */
export async function maybeUpdatePersonalRecord(
  userId: string,
  exerciseId: string,
  recordType: "max_weight" | "max_reps" | "max_volume",
  value: number,
  sessionId: string
): Promise<boolean> {
  const { data: existing, error: fetchError } = await supabase
    .from("personal_records")
    .select("*")
    .eq("user_id", userId)
    .eq("exercise_id", exerciseId)
    .eq("record_type", recordType)
    .maybeSingle();
  if (fetchError) throw new Error(fetchError.message);

  if (existing && existing.value >= value) {
    return false;
  }

  const { error: upsertError } = await supabase.from("personal_records").upsert(
    {
      user_id: userId,
      exercise_id: exerciseId,
      record_type: recordType,
      value,
      achieved_at: new Date().toISOString(),
      session_id: sessionId
    },
    { onConflict: "user_id,exercise_id,record_type" }
  );
  if (upsertError) throw new Error(upsertError.message);
  return true;
}

export async function getTodayWorkoutCount(userId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const { count, error } = await supabase
    .from("workout_sessions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .not("completed_at", "is", null)
    .gte("completed_at", startOfDay.toISOString());
  if (error) throw new Error(error.message);
  return count ?? 0;
}
