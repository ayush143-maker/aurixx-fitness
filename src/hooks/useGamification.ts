import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureTodaysQuests, getAllAchievements, getUserAchievements, getXpTransactions, checkStreakAchievements } from "@/api/gamification";
import { Profile } from "@/types/database.types";
import { useEffect } from "react";

export function useTodaysQuests(userId: string | undefined) {
  return useQuery({
    queryKey: ["today-quests", userId],
    queryFn: () => ensureTodaysQuests(userId as string),
    enabled: !!userId
  });
}

export function useAllAchievements() {
  return useQuery({
    queryKey: ["achievements"],
    queryFn: getAllAchievements
  });
}

export function useUserAchievements(userId: string | undefined) {
  return useQuery({
    queryKey: ["user-achievements", userId],
    queryFn: () => getUserAchievements(userId as string),
    enabled: !!userId
  });
}

export function useXpTransactions(userId: string | undefined) {
  return useQuery({
    queryKey: ["xp-transactions", userId],
    queryFn: () => getXpTransactions(userId as string),
    enabled: !!userId
  });
}

/**
 * Runs a streak-achievement check once whenever the user's current_streak
 * changes, since this isn't covered by a database trigger.
 */
export function useStreakAchievementCheck(userId: string | undefined, profile: Profile | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId || !profile) return;
    checkStreakAchievements(userId, profile)
      .then((newlyUnlocked) => {
        if (newlyUnlocked.length > 0) {
          queryClient.invalidateQueries({ queryKey: ["user-achievements", userId] });
          queryClient.invalidateQueries({ queryKey: ["profile", userId] });
        }
      })
      .catch(() => {
        // Non-critical background check; ignore errors silently.
      });
  }, [userId, profile?.current_streak]);
}
