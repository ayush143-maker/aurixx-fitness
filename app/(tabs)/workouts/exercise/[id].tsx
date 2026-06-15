import React from "react";
import { View, Pressable } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { Screen, Text, Card, Badge, Skeleton, EmptyState } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { useExercise, useExerciseHistory } from "@/hooks/useExercises";
import { useAuthStore } from "@/stores/authStore";
import { formatCategoryLabel } from "@/utils/formatters";
import { formatDateShort } from "@/utils/dateHelpers";
import { TrendingUp } from "lucide-react-native";

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);

  const { data: exercise, isLoading } = useExercise(id);
  const { data: history } = useExerciseHistory(user?.id, id);

  const chartData = (history ?? []).map((h: { date: string; maxWeight: number; totalVolume: number }) => ({
    value: h.maxWeight,
    label: formatDateShort(h.date),
    dataPointText: String(h.maxWeight)
  }));

  return (
    <Screen scroll edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2" style={{ flex: 1 }} numberOfLines={1}>
          {exercise?.name ?? "Exercise"}
        </Text>
      </View>

      {isLoading ? (
        <Skeleton height={120} />
      ) : exercise ? (
        <>
          <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
            <Badge label={formatCategoryLabel(exercise.category)} variant="primary" />
            {exercise.equipment ? <Badge label={formatCategoryLabel(exercise.equipment)} /> : null}
          </View>

          {exercise.muscle_groups.length > 0 ? (
            <Card style={{ marginBottom: spacing.lg }}>
              <Text variant="h3" style={{ marginBottom: spacing.sm }}>
                Muscle Groups
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
                {exercise.muscle_groups.map((mg: string) => (
                  <Badge key={mg} label={formatCategoryLabel(mg)} size="sm" />
                ))}
              </View>
            </Card>
          ) : null}

          {exercise.instructions ? (
            <Card style={{ marginBottom: spacing.lg }}>
              <Text variant="h3" style={{ marginBottom: spacing.sm }}>
                How To
              </Text>
              <Text variant="body" color="secondary">
                {exercise.instructions}
              </Text>
            </Card>
          ) : null}

          <Card>
            <Text variant="h3" style={{ marginBottom: spacing.lg }}>
              Your Progress
            </Text>
            {chartData.length >= 2 ? (
              <LineChart
                data={chartData}
                color={colors.primary}
                thickness={3}
                dataPointsColor={colors.primary}
                yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
                xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 10 }}
                noOfSections={4}
                width={260}
                spacing={50}
                hideRules
                yAxisColor={colors.border}
                xAxisColor={colors.border}
              />
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No history yet"
                description="Complete a few workouts with this exercise to see your progress over time"
              />
            )}
          </Card>
        </>
      ) : (
        <EmptyState icon={TrendingUp} title="Exercise not found" />
      )}
    </Screen>
  );
}
