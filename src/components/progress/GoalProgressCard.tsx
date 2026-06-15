import React from "react";
import { View, Pressable } from "react-native";
import { Target, ChevronRight } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { Goal } from "@/types/database.types";
import { calculateGoalProgress } from "@/api/goals";
import { formatCategoryLabel, formatWeight } from "@/utils/formatters";
import { daysBetween, todayISODate } from "@/utils/dateHelpers";

interface GoalProgressCardProps {
  goal: Goal;
  onPress?: () => void;
}

export function GoalProgressCard({ goal, onPress }: GoalProgressCardProps) {
  const colors = useThemeStore((s) => s.colors);
  const percent = calculateGoalProgress(goal);
  const daysLeft = goal.deadline ? daysBetween(todayISODate(), goal.deadline) : null;

  return (
    <Pressable onPress={onPress}>
      <Card style={{ marginBottom: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.sm }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              backgroundColor: `${colors.primary}1A`,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Target size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{formatCategoryLabel(goal.goal_type)}</Text>
            <Text variant="caption" color="secondary">
              Target: {formatWeight(goal.target_value)}
              {daysLeft != null ? ` · ${daysLeft > 0 ? `${daysLeft} days left` : "Deadline passed"}` : ""}
            </Text>
          </View>
          {onPress ? <ChevronRight size={18} color={colors.textMuted} /> : null}
        </View>
        <View style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, overflow: "hidden" }}>
          <View style={{ height: "100%", width: `${percent}%`, backgroundColor: colors.primary, borderRadius: radius.full }} />
        </View>
        <Text variant="caption" color="secondary" style={{ marginTop: spacing.xs }}>
          {percent}% complete
        </Text>
      </Card>
    </Pressable>
  );
}
