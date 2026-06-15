import React from "react";
import { View } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";

interface StatCardProps {
  icon: LucideIcon;
  iconColor: string;
  label: string;
  value: string;
  sublabel?: string;
}

export function StatCard({ icon: Icon, iconColor, label, value, sublabel }: StatCardProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <Card style={{ flex: 1 }} padding="lg">
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.md,
          backgroundColor: `${iconColor}1A`,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.sm
        }}
      >
        <Icon size={18} color={iconColor} />
      </View>
      <Text variant="h2">{value}</Text>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
      {sublabel ? (
        <Text variant="caption" color="muted" style={{ marginTop: 2 }}>
          {sublabel}
        </Text>
      ) : null}
    </Card>
  );
}
