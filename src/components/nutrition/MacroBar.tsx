import React from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";

interface MacroBarProps {
  label: string;
  current: number;
  goal: number;
  unit?: string;
  color: string;
}

export function MacroBar({ label, current, goal, unit = "g", color }: MacroBarProps) {
  const colors = useThemeStore((s) => s.colors);
  const percent = goal > 0 ? Math.min(100, (current / goal) * 100) : 0;

  return (
    <View style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.xs }}>
        <Text variant="bodyMedium">{label}</Text>
        <Text variant="caption" color="secondary">
          {Math.round(current)} / {Math.round(goal)} {unit}
        </Text>
      </View>
      <View style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, overflow: "hidden" }}>
        <View style={{ height: "100%", width: `${percent}%`, backgroundColor: color, borderRadius: radius.full }} />
      </View>
    </View>
  );
}
