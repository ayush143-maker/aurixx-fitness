import React from "react";
import { View, Pressable } from "react-native";
import { ChevronRight, ClipboardList } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { WorkoutPlan } from "@/types/database.types";

interface PlanCardProps {
  plan: WorkoutPlan;
  exerciseCount?: number;
  onPress: () => void;
}

export function PlanCard({ plan, exerciseCount, onPress }: PlanCardProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Pressable onPress={onPress}>
      <Card style={{ marginBottom: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: radius.md,
              backgroundColor: `${colors.primary}1A`,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <ClipboardList size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{plan.name}</Text>
            {plan.description ? (
              <Text variant="caption" color="secondary" numberOfLines={1}>
                {plan.description}
              </Text>
            ) : exerciseCount != null ? (
              <Text variant="caption" color="secondary">
                {exerciseCount} {exerciseCount === 1 ? "exercise" : "exercises"}
              </Text>
            ) : null}
          </View>
          <ChevronRight size={20} color={colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}
