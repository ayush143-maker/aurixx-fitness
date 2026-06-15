import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { LineChart } from "react-native-gifted-charts";
import { Scale, Ruler, Target, TrendingUp } from "lucide-react-native";
import { Screen, Text, Card, EmptyState, Skeleton } from "@/components/ui";
import { GoalProgressCard } from "@/components/progress/GoalProgressCard";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useWeightLogs, useLatestWeight, useActiveGoal, useBodyMeasurements } from "@/hooks/useProgress";
import { formatDateShort, formatDateLong } from "@/utils/dateHelpers";
import { formatWeight } from "@/utils/formatters";
import { WeightLog } from "@/types/database.types";

export default function ProgressScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);

  const { data: weightLogs, isLoading: loadingWeights } = useWeightLogs(user?.id);
  const { data: latestWeight } = useLatestWeight(user?.id);
  const { data: activeGoal } = useActiveGoal(user?.id);
  const { data: measurements } = useBodyMeasurements(user?.id);

  const chartData = (weightLogs ?? [])
    .slice()
    .reverse()
    .slice(-14)
    .map((log: WeightLog) => ({
      value: log.weight_kg,
      label: formatDateShort(log.logged_at),
      dataPointText: log.weight_kg.toFixed(1)
    }));

  const latestMeasurement = measurements?.[0];

  return (
    <Screen scroll>
      <Text variant="display" style={{ marginBottom: spacing.xl }}>
        Progress
      </Text>

      {/* Current Weight */}
      <Card style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
          <View>
            <Text variant="caption" color="secondary">
              Current Weight
            </Text>
            <Text variant="display" style={{ marginTop: spacing.xs }}>
              {latestWeight ? formatWeight(latestWeight.weight_kg) : "—"}
            </Text>
            {latestWeight ? (
              <Text variant="caption" color="muted">
                Last logged {formatDateLong(latestWeight.logged_at)}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/progress/weight-log")}
            style={{
              width: 44,
              height: 44,
              borderRadius: radius.md,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Scale size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {loadingWeights ? (
          <Skeleton height={140} />
        ) : chartData.length >= 2 ? (
          <LineChart
            data={chartData}
            color={colors.primary}
            thickness={3}
            dataPointsColor={colors.primary}
            yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 9 }}
            noOfSections={4}
            width={260}
            spacing={chartData.length > 7 ? 28 : 50}
            hideRules
            yAxisColor={colors.border}
            xAxisColor={colors.border}
            curved
          />
        ) : (
          <EmptyState icon={TrendingUp} title="No weight history" description="Log your weight to start tracking trends" />
        )}
      </Card>

      {/* Goal */}
      {activeGoal ? (
        <View>
          <Text variant="h3" style={{ marginBottom: spacing.md }}>
            Active Goal
          </Text>
          <GoalProgressCard goal={activeGoal} onPress={() => router.push("/(tabs)/profile/goals")} />
        </View>
      ) : (
        <Card style={{ marginBottom: spacing.lg }}>
          <EmptyState
            icon={Target}
            title="No active goal"
            description="Set a goal to track your progress"
            actionLabel="Set Goal"
            onAction={() => router.push("/(tabs)/profile/goals")}
          />
        </Card>
      )}

      {/* Measurements */}
      <Pressable onPress={() => router.push("/(tabs)/progress/measurements")}>
        <Card style={{ marginBottom: spacing.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm }}>
            <Text variant="h3">Body Measurements</Text>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.md,
                backgroundColor: `${colors.accent}1A`,
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Ruler size={18} color={colors.accent} />
            </View>
          </View>
          {latestMeasurement ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.lg }}>
              <MeasurementStat label="Chest" value={latestMeasurement.chest_cm} />
              <MeasurementStat label="Waist" value={latestMeasurement.waist_cm} />
              <MeasurementStat label="Hips" value={latestMeasurement.hips_cm} />
              <MeasurementStat label="Bicep" value={latestMeasurement.bicep_cm} />
              <MeasurementStat label="Thigh" value={latestMeasurement.thigh_cm} />
            </View>
          ) : (
            <Text variant="body" color="secondary">
              Tap to log your body measurements
            </Text>
          )}
        </Card>
      </Pressable>
    </Screen>
  );
}

function MeasurementStat({ label, value }: { label: string; value: number | null }) {
  if (value == null) return null;
  return (
    <View>
      <Text variant="h3">{value}cm</Text>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
    </View>
  );
}
