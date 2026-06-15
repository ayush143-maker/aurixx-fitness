import React from "react";
import { Text as RNText, TextProps, TextStyle } from "react-native";
import { useThemeStore } from "@/stores/themeStore";
import { typography, TypographyVariant } from "@/theme/typography";

interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: "primary" | "secondary" | "muted" | "accent" | "danger" | "success" | "warning" | "inverse";
}

export function Text({ variant = "body", color = "primary", style, ...props }: ThemedTextProps) {
  const colors = useThemeStore((s) => s.colors);

  const colorMap: Record<string, string> = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    muted: colors.textMuted,
    accent: colors.accent,
    danger: colors.danger,
    success: colors.success,
    warning: colors.warning,
    inverse: colors.surface
  };

  const baseStyle: TextStyle = {
    ...typography[variant],
    color: colorMap[color]
  };

  return <RNText style={[baseStyle, style]} {...props} />;
}
