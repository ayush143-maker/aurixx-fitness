import { supabase } from "@/lib/supabase";
import { Achievement, Profile, Quest, UserAchievement, UserQuest, XpTransaction } from "@/types/database.types";
import { todayISODate } from "@/utils/dateHelpers";

/**
 * Ensures the user has quest rows assigned for today. If none exist yet
 * (first load of the day), creates one row per quest template with
 * progress 0 / completed false. Idempotent due to the unique constraint
 * on (user_id, quest_id, assigned_date).
 */
export async function ensureTodaysQuests(userId: string): Promise<UserQuest[]> {
  const today = todayISODate();

  const { data: existing, error: existingError } = await supabase
    .from("user_quests")
    .select("*, quest:quests(*)")
    .eq("user_id", userId)
    .eq("assigned_date", today);
  if (existingError) throw new Error(existingError.message);

  if (existing && existing.length > 0) {
    return existing as unknown as UserQuest[];
  }

  const { data: questTemplates, error: questError } = await supabase.from("quests").select("*");
  if (questError) throw new Error(questError.message);

  const targets: Record<string, number> = {
    daily_workout: 1,
    daily_water: 2000,
    daily_log_weight: 1
  };

  const rows = (questTemplates as Quest[]).map((q) => ({
    user_id: userId,
    quest_id: q.id,
    assigned_date: today,
    progress: 0,
    target: targets[q.code] ?? 1,
    completed: false
  }));

  const { data: inserted, error: insertError } = await supabase
    .from("user_quests")
    .upsert(rows, { onConflict: "user_id,quest_id,assigned_date", ignoreDuplicates: true })
    .select("*, quest:quests(*)");
  if (insertError) throw new Error(insertError.message);

  if (inserted && inserted.length > 0) {
    return inserted as unknown as UserQuest[];
  }

  const { data: refetched, error: refetchError } = await supabase
    .from("user_quests")
    .select("*, quest:quests(*)")
    .eq("user_id", userId)
    .eq("assigned_date", today);
  if (refetchError) throw new Error(refetchError.message);
  return refetched as unknown as UserQuest[];
}

export async function getAllAchievements(): Promise<Achievement[]> {
  const { data, error } = await supabase.from("achievements").select("*").order("xp_reward", { ascending: true });
  if (error) throw new Error(error.message);
  return data as Achievement[];
}

export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
  const { data, error } = await supabase
    .from("user_achievements")
    .select("*, achievement:achievements(*)")
    .eq("user_id", userId)
    .order("unlocked_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as unknown as UserAchievement[];
}

export async function getXpTransactions(userId: string, limit = 20): Promise<XpTransaction[]> {
  const { data, error } = await supabase
    .from("xp_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data as XpTransaction[];
}

/**
 * Checks streak-based achievements (streak_3, streak_7, streak_30) against the
 * user's current_streak and unlocks any newly-earned ones, awarding XP.
 * This complements the server-side workout-completion trigger, which does not
 * currently evaluate streak criteria.
 */
export async function checkStreakAchievements(userId: string, profile: Profile): Promise<Achievement[]> {
  const { data: streakAchievements, error } = await supabase
    .from("achievements")
    .select("*")
    .filter("criteria->>type", "eq", "streak");
  if (error) throw new Error(error.message);

  const { data: unlocked, error: unlockedError } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);
  if (unlockedError) throw new Error(unlockedError.message);

  const unlockedIds = new Set((unlocked ?? []).map((u) => u.achievement_id));
  const newlyUnlocked: Achievement[] = [];

  for (const achievement of streakAchievements as Achievement[]) {
    if (unlockedIds.has(achievement.id)) continue;
    const criteria = achievement.criteria as unknown as { type: string; value: number };
    if (profile.current_streak >= criteria.value) {
      const { error: insertError } = await supabase
        .from("user_achievements")
        .insert({ user_id: userId, achievement_id: achievement.id });
      if (insertError) continue;

      await supabase.from("xp_transactions").insert({
        user_id: userId,
        amount: achievement.xp_reward,
        reason: `achievement:${achievement.code}`
      });
      await supabase
        .from("profiles")
        .update({ xp: profile.xp + achievement.xp_reward })
        .eq("id", userId);

      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}

export async function getTodayQuestProgress(userId: string): Promise<{ completed: number; total: number }> {
  const quests = await ensureTodaysQuests(userId);
  const completed = quests.filter((q) => q.completed).length;
  return { completed, total: quests.length };
}
