import { supabase } from "@/lib/supabase";
import { Profile } from "@/types/database.types";

export async function completeOnboarding(
  userId: string,
  data: {
    full_name: string;
    date_of_birth: string;
    gender: Profile["gender"];
    height_cm: number;
    activity_level: Profile["activity_level"];
  }
): Promise<Profile> {
  const { data: updated, error } = await supabase
    .from("profiles")
    .update(data)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return updated as Profile;
}

export async function isOnboardingComplete(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("date_of_birth, height_cm, activity_level")
    .eq("id", userId)
    .single();
  if (error) throw new Error(error.message);
  return !!(data.date_of_birth && data.height_cm && data.activity_level);
}
