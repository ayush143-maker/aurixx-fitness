import React, { useEffect } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, { useAnimatedProps, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import { useThemeStore } from "@/stores/themeStore";
import { Text } from "./Text";

interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0-100
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
  showPercentage?: boolean;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
  size = 120,
  strokeWidth = 12,
  progress,
  color,
  trackColor,
  label,
  sublabel,
  showPercentage = true
}: ProgressRingProps) {
  const colors = useThemeStore((s) => s.colors);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference - (circumference * Math.min(100, Math.max(0, animatedProgress.value))) / 100
  }));

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor ?? colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color ?? colors.primary}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      <View style={{ position: "absolute", alignItems: "center" }}>
        {label ? (
          <Text variant="h2" style={{ textAlign: "center" }}>
            {label}
          </Text>
        ) : showPercentage ? (
          <Text variant="h2">{Math.round(progress)}%</Text>
        ) : null}
        {sublabel ? (
          <Text variant="caption" color="secondary">
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
