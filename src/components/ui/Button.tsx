import React from "react";
import { ActivityIndicator, Pressable, PressableProps, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";
import { Text } from "./Text";

interface ButtonProps extends Omit<PressableProps, "style"> {
  label: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = true,
  disabled,
  style,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const colors = useThemeStore((s) => s.colors);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const heightMap = { sm: 40, md: 48, lg: 56 };
  const fontSizeVariant = size === "sm" ? "bodySemibold" : "bodySemibold";

  const variantStyles: Record<string, { bg: string; border?: string; textColor: string }> = {
    primary: { bg: colors.primary, textColor: "#FFFFFF" },
    secondary: { bg: colors.accent, textColor: "#0B0E14" },
    outline: { bg: "transparent", border: colors.border, textColor: colors.textPrimary },
    ghost: { bg: "transparent", textColor: colors.primary },
    danger: { bg: colors.danger, textColor: "#FFFFFF" }
  };

  const v = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <AnimatedPressable
      disabled={isDisabled}
      onPressIn={(e) => {
        scale.value = withTiming(0.97, { duration: 80 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withTiming(1, { duration: 80 });
        onPressOut?.(e);
      }}
      style={[
        {
          height: heightMap[size],
          borderRadius: radius.md,
          backgroundColor: v.bg,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: spacing.xl,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start"
        },
        animatedStyle,
        style
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={v.textColor} />
      ) : (
        <Text variant={fontSizeVariant} style={{ color: v.textColor }}>
          {label}
        </Text>
      )}
    </AnimatedPressable>
  );
}
