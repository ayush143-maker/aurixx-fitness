import React from "react";
import { View, ViewProps, ViewStyle } from "react-native";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";

interface CardProps extends ViewProps {
  padding?: keyof typeof spacing;
  variant?: "surface" | "surfaceAlt";
}

export function Card({ padding = "lg", variant = "surface", style, children, ...props }: CardProps) {
  const colors = useThemeStore((s) => s.colors);

  const baseStyle: ViewStyle = {
    backgroundColor: variant === "surface" ? colors.surface : colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing[padding],
    borderWidth: 1,
    borderColor: colors.border
  };

  return (
    <View style={[baseStyle, style]} {...props}>
      {children}
    </View>
  );
}
