import React from "react";
import { View, Pressable } from "react-native";
import { Trash2 } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { NutritionLog } from "@/types/database.types";

interface NutritionLogItemProps {
  log: NutritionLog;
  onDelete: () => void;
}

export function NutritionLogItem({ log, onDelete }: NutritionLogItemProps) {
  const colors = useThemeStore((s) => s.colors);
  const food = log.food;
  if (!food) return null;

  const calories = Math.round(food.calories_per_unit * log.quantity);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyMedium">{food.name}</Text>
        <Text variant="caption" color="secondary">
          {log.quantity} × {food.unit_label} · {calories} kcal
        </Text>
      </View>
      <Pressable onPress={onDelete} hitSlop={8}>
        <Trash2 size={16} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}
