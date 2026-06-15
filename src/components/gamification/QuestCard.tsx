import React from "react";
import { View } from "react-native";
import { CheckCircle2, Circle } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { UserQuest } from "@/types/database.types";

interface QuestCardProps {
  userQuest: UserQuest;
}

export function QuestCard({ userQuest }: QuestCardProps) {
  const colors = useThemeStore((s) => s.colors);
  const quest = userQuest.quest;
  if (!quest) return null;

  const progressPercent = userQuest.target > 0 ? Math.min(100, (userQuest.progress / userQuest.target) * 100) : 0;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.md
      }}
    >
      {userQuest.completed ? (
        <CheckCircle2 size={22} color={colors.success} />
      ) : (
        <Circle size={22} color={colors.textMuted} />
      )}
      <View style={{ flex: 1 }}>
        <Text variant="bodySemibold" color={userQuest.completed ? "muted" : "primary"}>
          {quest.title}
        </Text>
        <Text variant="caption" color="secondary">
          {quest.description}
        </Text>
        {!userQuest.completed && userQuest.target > 1 ? (
          <View
            style={{
              height: 4,
              borderRadius: radius.full,
              backgroundColor: colors.surfaceAlt,
              marginTop: spacing.xs,
              overflow: "hidden"
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${progressPercent}%`,
                backgroundColor: colors.primary,
                borderRadius: radius.full
              }}
            />
          </View>
        ) : null}
      </View>
      <Text variant="captionSemibold" color="accent">
        +{quest.xp_reward} XP
      </Text>
    </View>
  );
}
