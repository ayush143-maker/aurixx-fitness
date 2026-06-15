import React from "react";
import { View } from "react-native";
import { Award, Lock } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { Achievement } from "@/types/database.types";

interface AchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
}

export function AchievementCard({ achievement, unlocked }: AchievementCardProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Card style={{ flex: 1, alignItems: "center", opacity: unlocked ? 1 : 0.5 }} padding="lg">
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: unlocked ? `${colors.accent}22` : colors.surfaceAlt,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.sm
        }}
      >
        {unlocked ? <Award size={26} color={colors.accent} /> : <Lock size={22} color={colors.textMuted} />}
      </View>
      <Text variant="bodySemibold" style={{ textAlign: "center" }}>
        {achievement.title}
      </Text>
      <Text variant="caption" color="secondary" style={{ textAlign: "center", marginTop: spacing.xs }}>
        {achievement.description}
      </Text>
      <Text variant="captionSemibold" color="accent" style={{ marginTop: spacing.sm }}>
        +{achievement.xp_reward} XP
      </Text>
    </Card>
  );
}
