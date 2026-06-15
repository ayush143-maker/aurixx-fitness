import React from "react";
import { View } from "react-native";
import { BaseToast, ErrorToast, ToastConfigParams } from "react-native-toast-message";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";

export function useToastConfig() {
  const colors = useThemeStore((s) => s.colors);

  return {
    success: (props: ToastConfigParams<any>) => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: colors.success,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          height: "auto",
          paddingVertical: spacing.sm
        }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        text1Style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.textPrimary }}
        text2Style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.textSecondary }}
      />
    ),
    error: (props: ToastConfigParams<any>) => (
      <ErrorToast
        {...props}
        style={{
          borderLeftColor: colors.danger,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          height: "auto",
          paddingVertical: spacing.sm
        }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        text1Style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.textPrimary }}
        text2Style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.textSecondary }}
      />
    ),
    info: (props: ToastConfigParams<any>) => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: colors.primary,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          height: "auto",
          paddingVertical: spacing.sm
        }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        text1Style={{ fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.textPrimary }}
        text2Style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.textSecondary }}
      />
    )
  };
}
