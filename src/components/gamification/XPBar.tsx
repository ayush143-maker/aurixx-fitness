import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { xpProgressInLevel } from "@/utils/formatters";

interface XPBarProps {
  xp: number;
  level: number;
}

export function XPBar({ xp, level }: XPBarProps) {
  const colors = useThemeStore((s) => s.colors);
  const { current, required, percent } = xpProgressInLevel(xp, level);
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(percent, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [percent]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`
  }));

  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.xs }}>
        <Text variant="bodySemibold">Level {level}</Text>
        <Text variant="caption" color="secondary">
          {Math.max(0, Math.round(current))} / {Math.round(required)} XP
        </Text>
      </View>
      <View
        style={{
          height: 10,
          borderRadius: radius.full,
          backgroundColor: colors.surfaceAlt,
          overflow: "hidden"
        }}
      >
        <Animated.View
          style={[
            {
              height: "100%",
              borderRadius: radius.full,
              backgroundColor: colors.accent
            },
            animatedStyle
          ]}
        />
      </View>
    </View>
  );
}
