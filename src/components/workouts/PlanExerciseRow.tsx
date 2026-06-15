import React, { useState } from "react";
import { View, Pressable, TextInput } from "react-native";
import { Trash2, GripVertical } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { WorkoutPlanExercise } from "@/types/database.types";
import { supabase } from "@/lib/supabase";

interface PlanExerciseRowProps {
  planExercise: WorkoutPlanExercise;
  onRemove: () => void;
  onUpdated: () => void;
}

export function PlanExerciseRow({ planExercise, onRemove, onUpdated }: PlanExerciseRowProps) {
  const colors = useThemeStore((s) => s.colors);
  const [sets, setSets] = useState(String(planExercise.target_sets));
  const [reps, setReps] = useState(String(planExercise.target_reps));
  const [weight, setWeight] = useState(planExercise.target_weight != null ? String(planExercise.target_weight) : "");

  const commit = async () => {
    const updates = {
      target_sets: Math.max(1, parseInt(sets, 10) || 1),
      target_reps: Math.max(1, parseInt(reps, 10) || 1),
      target_weight: weight ? parseFloat(weight) : null
    };
    await supabase.from("workout_plan_exercises").update(updates).eq("id", planExercise.id);
    onUpdated();
  };

  return (
    <Card style={{ marginBottom: spacing.sm }} padding="md">
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <GripVertical size={18} color={colors.textMuted} />
        <View style={{ flex: 1 }}>
          <Text variant="bodySemibold">{planExercise.exercise?.name ?? "Exercise"}</Text>
          <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.sm }}>
            <FieldInput label="Sets" value={sets} onChangeText={setSets} onBlur={commit} colors={colors} />
            <FieldInput label="Reps" value={reps} onChangeText={setReps} onBlur={commit} colors={colors} />
            <FieldInput label="Weight (kg)" value={weight} onChangeText={setWeight} onBlur={commit} colors={colors} placeholder="—" />
          </View>
        </View>
        <Pressable onPress={onRemove} hitSlop={8}>
          <Trash2 size={18} color={colors.danger} />
        </Pressable>
      </View>
    </Card>
  );
}

function FieldInput({
  label,
  value,
  onChangeText,
  onBlur,
  colors,
  placeholder
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  onBlur: () => void;
  colors: ReturnType<typeof useThemeStore.getState>["colors"];
  placeholder?: string;
}) {
  return (
    <View>
      <Text variant="caption" color="muted">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        keyboardType="numeric"
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={{
          width: 56,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.sm,
          borderRadius: radius.sm,
          backgroundColor: colors.surfaceAlt,
          color: colors.textPrimary,
          fontFamily: "Inter_500Medium",
          fontSize: 14,
          marginTop: 2
        }}
      />
    </View>
  );
}
