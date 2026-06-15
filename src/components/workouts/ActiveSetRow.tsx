import React from "react";
import { View, TextInput, Pressable } from "react-native";
import { Check, X } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { ActiveSetEntry } from "@/stores/workoutSessionStore";

interface ActiveSetRowProps {
  set: ActiveSetEntry;
  onUpdate: (updates: Partial<ActiveSetEntry>) => void;
  onToggleComplete: () => void;
  onRemove: () => void;
}

export function ActiveSetRow({ set, onUpdate, onToggleComplete, onRemove }: ActiveSetRowProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        opacity: set.completed ? 0.6 : 1
      }}
    >
      <View style={{ width: 28 }}>
        <Text variant="bodySemibold" color="secondary">
          {set.setNumber}
        </Text>
      </View>

      <TextInput
        value={set.weight}
        onChangeText={(v) => onUpdate({ weight: v })}
        keyboardType="numeric"
        placeholder="kg"
        placeholderTextColor={colors.textMuted}
        style={inputStyle(colors)}
      />
      <Text variant="body" color="muted">
        ×
      </Text>
      <TextInput
        value={set.reps}
        onChangeText={(v) => onUpdate({ reps: v })}
        keyboardType="numeric"
        placeholder="reps"
        placeholderTextColor={colors.textMuted}
        style={inputStyle(colors)}
      />

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={onToggleComplete}
        style={{
          width: 32,
          height: 32,
          borderRadius: radius.sm,
          backgroundColor: set.completed ? colors.success : colors.surfaceAlt,
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <Check size={18} color={set.completed ? "#FFFFFF" : colors.textMuted} />
      </Pressable>

      <Pressable onPress={onRemove} hitSlop={8}>
        <X size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

function inputStyle(colors: ReturnType<typeof useThemeStore.getState>["colors"]) {
  return {
    width: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    color: colors.textPrimary,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    textAlign: "center" as const
  };
}
