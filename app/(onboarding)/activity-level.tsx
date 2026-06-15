import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Screen, Text, Button } from "@/components/ui";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { Profile } from "@/types/database.types";

const LEVELS: Array<{ value: NonNullable<Profile["activity_level"]>; label: string; description: string }> = [
  { value: "sedentary", label: "Sedentary", description: "Little to no exercise, desk job" },
  { value: "light", label: "Lightly Active", description: "Light exercise 1-3 days/week" },
  { value: "moderate", label: "Moderately Active", description: "Moderate exercise 3-5 days/week" },
  { value: "active", label: "Active", description: "Hard exercise 6-7 days/week" },
  { value: "very_active", label: "Very Active", description: "Physical job or twice-daily training" }
];

export default function ActivityLevelScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const setActivityLevel = useOnboardingStore((s) => s.setActivityLevel);
  const draft = useOnboardingStore((s) => s.draft);
  const [selected, setSelected] = useState<Profile["activity_level"]>(draft.activity_level ?? null);

  const onContinue = () => {
    if (!selected) return;
    setActivityLevel(selected);
    router.push("/(onboarding)/goal-setup");
  };

  return (
    <Screen scroll>
      <Pressable onPress={() => router.back()} style={{ marginTop: spacing.lg, marginBottom: spacing.lg }} hitSlop={8}>
        <ArrowLeft size={24} color={colors.textPrimary} />
      </Pressable>

      <View style={{ marginBottom: spacing["2xl"] }}>
        <Text variant="caption" color="accent">
          Step 2 of 3
        </Text>
        <Text variant="display" style={{ marginTop: spacing.xs }}>
          Activity level
        </Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          How active are you on a typical week?
        </Text>
      </View>

      <View style={{ gap: spacing.md }}>
        {LEVELS.map((level) => {
          const isSelected = selected === level.value;
          return (
            <Pressable
              key={level.value}
              onPress={() => setSelected(level.value)}
              style={{
                padding: spacing.lg,
                borderRadius: radius.lg,
                backgroundColor: isSelected ? `${colors.primary}1A` : colors.surface,
                borderWidth: 1.5,
                borderColor: isSelected ? colors.primary : colors.border
              }}
            >
              <Text variant="h3" color={isSelected ? "primary" : "primary"}>
                {level.label}
              </Text>
              <Text variant="body" color="secondary" style={{ marginTop: spacing.xs }}>
                {level.description}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button label="Continue" onPress={onContinue} disabled={!selected} style={{ marginTop: spacing["2xl"] }} />
    </Screen>
  );
}
