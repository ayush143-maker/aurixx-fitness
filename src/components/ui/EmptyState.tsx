import React from "react";
import { View } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { Text } from "./Text";
import { Button } from "./Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View style={{ alignItems: "center", justifyContent: "center", padding: spacing["3xl"], gap: spacing.md }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.surfaceAlt,
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <Icon size={28} color={colors.textMuted} />
      </View>
      <Text variant="h3" style={{ textAlign: "center" }}>
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="primary" fullWidth={false} style={{ marginTop: spacing.sm }} />
      ) : null}
    </View>
  );
}
