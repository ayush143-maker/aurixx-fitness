import { supabase } from "@/lib/supabase";
import { BodyMeasurement, WeightLog } from "@/types/database.types";

export async function getWeightLogs(userId: string, limit = 90): Promise<WeightLog[]> {
  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data as WeightLog[];
}

export async function getLatestWeight(userId: string): Promise<WeightLog | null> {
  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as WeightLog | null;
}

export async function upsertWeightLog(
  userId: string,
  weightKg: number,
  loggedAt: string,
  notes?: string
): Promise<WeightLog> {
  const { data, error } = await supabase
    .from("weight_logs")
    .upsert(
      { user_id: userId, weight_kg: weightKg, logged_at: loggedAt, notes: notes ?? null },
      { onConflict: "user_id,logged_at" }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as WeightLog;
}

export async function deleteWeightLog(id: string): Promise<void> {
  const { error } = await supabase.from("weight_logs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getBodyMeasurements(userId: string, limit = 50): Promise<BodyMeasurement[]> {
  const { data, error } = await supabase
    .from("body_measurements")
    .select("*")
    .eq("user_id", userId)
    .order("logged_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data as BodyMeasurement[];
}

export async function upsertBodyMeasurement(
  userId: string,
  loggedAt: string,
  measurements: {
    chest_cm?: number | null;
    waist_cm?: number | null;
    hips_cm?: number | null;
    bicep_cm?: number | null;
    thigh_cm?: number | null;
  }
): Promise<BodyMeasurement> {
  const { data, error } = await supabase
    .from("body_measurements")
    .upsert(
      { user_id: userId, logged_at: loggedAt, ...measurements },
      { onConflict: "user_id,logged_at" }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BodyMeasurement;
}

export async function deleteBodyMeasurement(id: string): Promise<void> {
  const { error } = await supabase.from("body_measurements").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
