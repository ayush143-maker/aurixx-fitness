import React, { useEffect } from "react";
import { View, ViewStyle } from "react-native";
import Animated, { useSharedValue, withRepeat, withTiming, useAnimatedStyle, Easing } from "react-native-reanimated";
import { useThemeStore } from "@/stores/themeStore";
import { radius } from "@/theme/spacing";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = "100%", height = 16, borderRadius: br = radius.sm, style }: SkeletonProps) {
  const colors = useThemeStore((s) => s.colors);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius: br,
          backgroundColor: colors.surfaceAlt
        },
        animatedStyle,
        style
      ]}
    />
  );
}

export function SkeletonCard() {
  return (
    <View style={{ gap: 12 }}>
      <Skeleton height={20} width="60%" />
      <Skeleton height={40} />
      <Skeleton height={14} width="40%" />
    </View>
  );
}
