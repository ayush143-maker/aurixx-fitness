import { supabase } from "@/lib/supabase";
import { Goal } from "@/types/database.types";

export async function getGoals(userId: string): Promise<Goal[]> {
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Goal[];
}

export async function getActiveGoal(userId: string): Promise<Goal | null> {
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Goal | null;
}

export async function createGoal(
  userId: string,
  goal: {
    goal_type: Goal["goal_type"];
    start_value: number;
    target_value: number;
    current_value: number;
    unit: string;
    deadline: string;
  }
): Promise<Goal> {
  const { data, error } = await supabase
    .from("goals")
    .insert({ user_id: userId, ...goal, status: "active" })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Goal;
}

export async function updateGoalStatus(goalId: string, status: Goal["status"]): Promise<Goal> {
  const { data, error } = await supabase
    .from("goals")
    .update({ status })
    .eq("id", goalId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Goal;
}

export async function deleteGoal(goalId: string): Promise<void> {
  const { error } = await supabase.from("goals").delete().eq("id", goalId);
  if (error) throw new Error(error.message);
}

export function calculateGoalProgress(goal: Goal): number {
  if (goal.start_value == null || goal.current_value == null) return 0;
  const totalChange = goal.target_value - goal.start_value;
  if (totalChange === 0) return 100;
  const currentChange = goal.current_value - goal.start_value;
  const percent = (currentChange / totalChange) * 100;
  return Math.min(100, Math.max(0, Math.round(percent)));
}
