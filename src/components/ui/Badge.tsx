import React from "react";
import { View, ViewStyle } from "react-native";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";
import { Text } from "./Text";

interface BadgeProps {
  label: string;
  variant?: "primary" | "accent" | "success" | "warning" | "danger" | "neutral";
  size?: "sm" | "md";
  style?: ViewStyle;
}

export function Badge({ label, variant = "neutral", size = "md", style }: BadgeProps) {
  const colors = useThemeStore((s) => s.colors);

  const variantColors: Record<string, { bg: string; text: string }> = {
    primary: { bg: `${colors.primary}22`, text: colors.primary },
    accent: { bg: `${colors.accent}22`, text: colors.accent },
    success: { bg: `${colors.success}22`, text: colors.success },
    warning: { bg: `${colors.warning}22`, text: colors.warning },
    danger: { bg: `${colors.danger}22`, text: colors.danger },
    neutral: { bg: colors.surfaceAlt, text: colors.textSecondary }
  };

  const v = variantColors[variant];

  return (
    <View
      style={[
        {
          backgroundColor: v.bg,
          borderRadius: radius.full,
          paddingHorizontal: size === "sm" ? spacing.sm : spacing.md,
          paddingVertical: size === "sm" ? 2 : spacing.xs,
          alignSelf: "flex-start"
        },
        style
      ]}
    >
      <Text variant={size === "sm" ? "caption" : "captionSemibold"} style={{ color: v.text }}>
        {label}
      </Text>
    </View>
  );
}
