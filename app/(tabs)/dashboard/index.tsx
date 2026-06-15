import React from "react";
import { View, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { Flame, Dumbbell, Zap, Droplets } from "lucide-react-native";
import { Screen, Text, Card, Button, Skeleton } from "@/components/ui";
import { StatCard } from "@/components/dashboard/StatCard";
import { XPBar } from "@/components/gamification/XPBar";
import { QuestCard } from "@/components/gamification/QuestCard";
import { useThemeStore } from "@/stores/themeStore";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { spacing, radius } from "@/theme/spacing";
import { useTodayWorkoutCount } from "@/hooks/useWorkouts";
import { useNutritionLogs, useWaterLogs } from "@/hooks/useNutrition";
import { useTodaysQuests, useStreakAchievementCheck } from "@/hooks/useGamification";
import { useActiveGoal } from "@/hooks/useProgress";
import { calculateNutritionTotals } from "@/api/nutrition";
import { calculateGoalProgress } from "@/api/goals";
import { todayISODate } from "@/utils/dateHelpers";
import { useQueryClient } from "@tanstack/react-query";
import { UserQuest } from "@/types/database.types";

export default function DashboardScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const profile = useUserStore((s) => s.profile);
  const fetchProfile = useUserStore((s) => s.fetchProfile);
  const queryClient = useQueryClient();
  const today = todayISODate();

  const { data: workoutCount, isLoading: loadingWorkouts } = useTodayWorkoutCount(user?.id);
  const { data: nutritionLogs, isLoading: loadingNutrition } = useNutritionLogs(user?.id, today);
  const { data: waterLogs } = useWaterLogs(user?.id, today);
  const { data: quests, isLoading: loadingQuests } = useTodaysQuests(user?.id);
  const { data: activeGoal } = useActiveGoal(user?.id);

  useStreakAchievementCheck(user?.id, profile);

  const totals = calculateNutritionTotals(nutritionLogs ?? [], waterLogs ?? []);

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    if (user) await fetchProfile(user.id);
    await queryClient.invalidateQueries();
    setRefreshing(false);
  };

  const firstName = profile?.full_name?.split(" ")[0] || profile?.username || "there";
  const goalProgress = activeGoal ? calculateGoalProgress(activeGoal) : null;

  return (
    <Screen
      scroll
      scrollProps={{
        refreshControl: <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }}
    >
      <View style={{ marginBottom: spacing.xl }}>
        <Text variant="body" color="secondary">
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </Text>
        <Text variant="display" style={{ marginTop: spacing.xs }}>
          Hey, {firstName} 👋
        </Text>
      </View>

      {/* XP Card */}
      <Card style={{ marginBottom: spacing.lg }}>
        {profile ? (
          <XPBar xp={profile.xp} level={profile.level} />
        ) : (
          <Skeleton height={32} />
        )}
      </Card>

      {/* Streak + Stats Grid */}
      <View style={{ flexDirection: "row", gap: spacing.md, marginBottom: spacing.md }}>
        <StatCard
          icon={Flame}
          iconColor={colors.warning}
          label="Day Streak"
          value={profile ? String(profile.current_streak) : "—"}
          sublabel={profile && profile.longest_streak > profile.current_streak ? `Best: ${profile.longest_streak}` : undefined}
        />
        <StatCard
          icon={Dumbbell}
          iconColor={colors.primary}
          label="Workouts Today"
          value={loadingWorkouts ? "—" : String(workoutCount ?? 0)}
        />
      </View>

      <View style={{ flexDirection: "row", gap: spacing.md, marginBottom: spacing.xl }}>
        <StatCard
          icon={Zap}
          iconColor={colors.accent}
          label="Calories Today"
          value={loadingNutrition ? "—" : String(Math.round(totals.calories))}
          sublabel="kcal consumed"
        />
        <StatCard
          icon={Droplets}
          iconColor="#4FA8FF"
          label="Water Intake"
          value={`${(totals.water / 1000).toFixed(1)}L`}
          sublabel="of 2.0L goal"
        />
      </View>

      {/* Goal Progress */}
      {activeGoal ? (
        <Card style={{ marginBottom: spacing.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm }}>
            <Text variant="h3">Your Goal</Text>
            <Text variant="captionSemibold" color="accent">
              {goalProgress}%
            </Text>
          </View>
          <Text variant="body" color="secondary" style={{ marginBottom: spacing.sm }}>
            {activeGoal.goal_type === "weight_loss" ? "Lose weight to" : activeGoal.goal_type === "weight_gain" ? "Gain weight to" : "Reach"}{" "}
            {activeGoal.target_value} {activeGoal.unit}
          </Text>
          <View style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, overflow: "hidden" }}>
            <View
              style={{
                height: "100%",
                width: `${goalProgress ?? 0}%`,
                backgroundColor: colors.primary,
                borderRadius: radius.full
              }}
            />
          </View>
        </Card>
      ) : null}

      {/* Daily Quests */}
      <Card style={{ marginBottom: spacing.lg }}>
        <Text variant="h3" style={{ marginBottom: spacing.xs }}>
          Daily Quests
        </Text>
        {loadingQuests ? (
          <View style={{ gap: spacing.sm }}>
            <Skeleton height={48} />
            <Skeleton height={48} />
            <Skeleton height={48} />
          </View>
        ) : (
          quests?.map((q: UserQuest, i: number) => (
            <View key={q.id} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.border }}>
              <QuestCard userQuest={q} />
            </View>
          ))
        )}
      </Card>

      {/* Quick Actions */}
      <Button
        label="Start a Workout"
        onPress={() => router.push("/(tabs)/workouts")}
        style={{ marginBottom: spacing.sm }}
      />
      <Button
        label="Log Food"
        variant="outline"
        onPress={() => router.push("/(tabs)/nutrition/add-food")}
      />
    </Screen>
  );
}
