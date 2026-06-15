import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Plus, Droplets } from "lucide-react-native";
import { Screen, Text, Card, ProgressRing, Skeleton } from "@/components/ui";
import { MacroBar } from "@/components/nutrition/MacroBar";
import { NutritionLogItem } from "@/components/nutrition/NutritionLogItem";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useNutritionLogs, useWaterLogs, useDeleteNutritionLog, useAddWaterLog } from "@/hooks/useNutrition";
import { useLatestWeight } from "@/hooks/useProgress";
import { calculateNutritionTotals } from "@/api/nutrition";
import { estimateDailyCalorieGoal, estimateMacroGoals } from "@/utils/calorieCalc";
import { todayISODate } from "@/utils/dateHelpers";
import { NutritionLog } from "@/types/database.types";

const MEAL_TYPES: Array<{ key: NutritionLog["meal_type"]; label: string }> = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
  { key: "snack", label: "Snacks" }
];

export default function NutritionScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const profile = useUserStore((s) => s.profile);
  const today = todayISODate();

  const { data: logs, isLoading } = useNutritionLogs(user?.id, today);
  const { data: waterLogs } = useWaterLogs(user?.id, today);
  const { data: latestWeight } = useLatestWeight(user?.id);
  const deleteLogMutation = useDeleteNutritionLog(user?.id, today);
  const addWaterMutation = useAddWaterLog(user?.id, today);

  const totals = calculateNutritionTotals(logs ?? [], waterLogs ?? []);
  const calorieGoal = profile ? estimateDailyCalorieGoal(profile, latestWeight?.weight_kg ?? null) : 2000;
  const macroGoals = estimateMacroGoals(calorieGoal);
  const caloriePercent = calorieGoal > 0 ? Math.min(100, (totals.calories / calorieGoal) * 100) : 0;
  const waterGoalMl = 2000;

  const handleAddWater = (amount: number) => {
    addWaterMutation.mutate(amount);
  };

  return (
    <Screen scroll>
      <Text variant="display" style={{ marginBottom: spacing.xl }}>
        Nutrition
      </Text>

      {/* Calorie Overview */}
      <Card style={{ marginBottom: spacing.lg, alignItems: "center" }}>
        {isLoading ? (
          <Skeleton height={120} borderRadius={60} width={120} />
        ) : (
          <ProgressRing
            progress={caloriePercent}
            label={String(Math.round(totals.calories))}
            sublabel={`of ${Math.round(calorieGoal)} kcal`}
            color={colors.primary}
          />
        )}
        <Text variant="caption" color="secondary" style={{ marginTop: spacing.md }}>
          {Math.max(0, Math.round(calorieGoal - totals.calories))} kcal remaining
        </Text>
      </Card>

      {/* Macros */}
      <Card style={{ marginBottom: spacing.lg }}>
        <Text variant="h3" style={{ marginBottom: spacing.md }}>
          Macros
        </Text>
        <MacroBar label="Protein" current={totals.protein} goal={macroGoals.protein} color={colors.primary} />
        <MacroBar label="Carbs" current={totals.carbs} goal={macroGoals.carbs} color={colors.accent} />
        <MacroBar label="Fat" current={totals.fat} goal={macroGoals.fat} color={colors.warning} />
      </Card>

      {/* Water */}
      <Card style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md }}>
          <Text variant="h3">Water Intake</Text>
          <Text variant="bodySemibold" color="accent">
            {(totals.water / 1000).toFixed(1)} / {(waterGoalMl / 1000).toFixed(1)} L
          </Text>
        </View>
        <View style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, overflow: "hidden", marginBottom: spacing.md }}>
          <View
            style={{
              height: "100%",
              width: `${Math.min(100, (totals.water / waterGoalMl) * 100)}%`,
              backgroundColor: "#4FA8FF",
              borderRadius: radius.full
            }}
          />
        </View>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {[250, 500, 750].map((amount) => (
            <Pressable
              key={amount}
              onPress={() => handleAddWater(amount)}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.xs,
                paddingVertical: spacing.sm,
                borderRadius: radius.md,
                backgroundColor: colors.surfaceAlt
              }}
            >
              <Droplets size={16} color="#4FA8FF" />
              <Text variant="bodySemibold">{amount}ml</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {/* Meals */}
      {MEAL_TYPES.map((meal) => {
        const mealLogs = (logs ?? []).filter((l: NutritionLog) => l.meal_type === meal.key);
        const mealCalories = mealLogs.reduce((sum: number, l: NutritionLog) => sum + (l.food?.calories_per_unit ?? 0) * l.quantity, 0);

        return (
          <Card key={meal.key} style={{ marginBottom: spacing.lg }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.xs }}>
              <Text variant="h3">{meal.label}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <Text variant="caption" color="secondary">
                  {Math.round(mealCalories)} kcal
                </Text>
                <Pressable
                  onPress={() => router.push({ pathname: "/(tabs)/nutrition/add-food", params: { mealType: meal.key } })}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: radius.sm,
                    backgroundColor: `${colors.primary}1A`,
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <Plus size={16} color={colors.primary} />
                </Pressable>
              </View>
            </View>
            {mealLogs.length === 0 ? (
              <Text variant="caption" color="muted">
                No items logged
              </Text>
            ) : (
              mealLogs.map((log: NutritionLog, i: number) => (
                <View key={log.id} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.border }}>
                  <NutritionLogItem log={log} onDelete={() => deleteLogMutation.mutate(log.id)} />
                </View>
              ))
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
