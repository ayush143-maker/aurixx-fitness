import React from "react";
import { View, Pressable } from "react-native";
import { ChevronRight, Plus } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { Exercise } from "@/types/database.types";
import { formatCategoryLabel } from "@/utils/formatters";

interface ExerciseCardProps {
  exercise: Exercise;
  onPress?: () => void;
  onAdd?: () => void;
}

export function ExerciseCard({ exercise, onPress, onAdd }: ExerciseCardProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Pressable onPress={onPress}>
      <Card style={{ marginBottom: spacing.sm }} padding="md">
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{exercise.name}</Text>
            <View style={{ flexDirection: "row", gap: spacing.xs, marginTop: spacing.xs }}>
              <Badge label={formatCategoryLabel(exercise.category)} variant="primary" size="sm" />
              {exercise.equipment ? <Badge label={formatCategoryLabel(exercise.equipment)} size="sm" /> : null}
            </View>
          </View>
          {onAdd ? (
            <Pressable
              onPress={onAdd}
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.md,
                backgroundColor: `${colors.primary}1A`,
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Plus size={20} color={colors.primary} />
            </Pressable>
          ) : (
            <ChevronRight size={20} color={colors.textMuted} />
          )}
        </View>
      </Card>
    </Pressable>
  );
}
