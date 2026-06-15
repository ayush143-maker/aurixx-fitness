import React from "react";
import { View, ViewStyle, ScrollView, ScrollViewProps } from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  scrollProps?: Omit<ScrollViewProps, "style" | "contentContainerStyle">;
}

export function Screen({
  children,
  scroll = false,
  edges = ["top", "left", "right"],
  style,
  contentContainerStyle,
  scrollProps
}: ScreenProps) {
  const colors = useThemeStore((s) => s.colors);

  if (scroll) {
    return (
      <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
        <ScrollView
          contentContainerStyle={[{ padding: spacing.xl, paddingBottom: spacing["4xl"] }, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
      <View style={[{ flex: 1, padding: spacing.xl }, contentContainerStyle]}>{children}</View>
    </SafeAreaView>
  );
}
