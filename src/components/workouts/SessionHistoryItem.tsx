import React from "react";
import { View, Pressable } from "react-native";
import { Clock, Flame } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { WorkoutSession } from "@/types/database.types";
import { formatDateLong, formatDuration, formatTime } from "@/utils/dateHelpers";

interface SessionHistoryItemProps {
  session: WorkoutSession;
  onPress?: () => void;
}

export function SessionHistoryItem({ session, onPress }: SessionHistoryItemProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Pressable onPress={onPress}>
      <Card style={{ marginBottom: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{session.name}</Text>
            <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
              {session.completed_at ? formatDateLong(session.completed_at.split("T")[0]) : ""} ·{" "}
              {session.completed_at ? formatTime(session.completed_at) : ""}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: spacing.lg, marginTop: spacing.sm }}>
          {session.duration_seconds != null ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Clock size={14} color={colors.textMuted} />
              <Text variant="caption" color="secondary">
                {formatDuration(session.duration_seconds)}
              </Text>
            </View>
          ) : null}
          {session.calories_burned != null ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Flame size={14} color={colors.warning} />
              <Text variant="caption" color="secondary">
                {Math.round(session.calories_burned)} kcal
              </Text>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
