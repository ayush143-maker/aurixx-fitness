import React, { useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ArrowLeft, Calendar } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Input, Button } from "@/components/ui";
import { goalSetupSchema, GoalSetupFormData } from "@/lib/validation";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useThemeStore } from "@/stores/themeStore";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { spacing, radius } from "@/theme/spacing";
import { Goal } from "@/types/database.types";
import { completeOnboarding } from "@/api/auth";
import { createGoal } from "@/api/goals";
import { upsertWeightLog } from "@/api/progress";
import { todayISODate } from "@/utils/dateHelpers";

const GOAL_TYPES: Array<{ value: Goal["goal_type"]; label: string }> = [
  { value: "weight_loss", label: "Lose Weight" },
  { value: "weight_gain", label: "Gain Weight" },
  { value: "muscle_gain", label: "Build Muscle" },
  { value: "maintenance", label: "Maintain" }
];

export default function GoalSetupScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const fetchProfile = useUserStore((s) => s.fetchProfile);
  const draft = useOnboardingStore((s) => s.draft);
  const reset = useOnboardingStore((s) => s.reset);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<GoalSetupFormData>({
    resolver: zodResolver(goalSetupSchema),
    defaultValues: {
      goal_type: "weight_loss",
      start_value: undefined as unknown as number,
      target_value: undefined as unknown as number,
      unit: "kg",
      deadline: ""
    }
  });

  const goalType = watch("goal_type");
  const deadline = watch("deadline");

  const onSubmit = async (data: GoalSetupFormData) => {
    if (!user) return;
    setSubmitting(true);

    try {
      await completeOnboarding(user.id, {
        full_name: draft.full_name,
        date_of_birth: draft.date_of_birth,
        gender: draft.gender,
        height_cm: draft.height_cm as number,
        activity_level: draft.activity_level
      });

      const weightKg = data.unit === "lb" ? data.start_value / 2.20462 : data.start_value;
      const targetKg = data.unit === "lb" ? data.target_value / 2.20462 : data.target_value;

      await upsertWeightLog(user.id, weightKg, todayISODate());

      await createGoal(user.id, {
        goal_type: data.goal_type,
        start_value: weightKg,
        target_value: targetKg,
        current_value: weightKg,
        unit: "kg",
        deadline: data.deadline
      });

      await fetchProfile(user.id);
      reset();
      router.replace("/(tabs)/dashboard");
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Setup failed",
        text2: err instanceof Error ? err.message : "Please try again"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <Pressable onPress={() => router.back()} style={{ marginTop: spacing.lg, marginBottom: spacing.lg }} hitSlop={8}>
        <ArrowLeft size={24} color={colors.textPrimary} />
      </Pressable>

      <View style={{ marginBottom: spacing["2xl"] }}>
        <Text variant="caption" color="accent">
          Step 3 of 3
        </Text>
        <Text variant="display" style={{ marginTop: spacing.xs }}>
          Set your goal
        </Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          We'll track your progress toward this target
        </Text>
      </View>

      <View style={{ gap: spacing.lg }}>
        <View>
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            Goal Type
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {GOAL_TYPES.map((g) => {
              const selected = goalType === g.value;
              return (
                <Pressable
                  key={g.value}
                  onPress={() => setValue("goal_type", g.value)}
                  style={{
                    paddingVertical: spacing.sm,
                    paddingHorizontal: spacing.lg,
                    borderRadius: radius.full,
                    backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.primary : colors.border
                  }}
                >
                  <Text variant="bodySemibold" style={{ color: selected ? "#FFFFFF" : colors.textPrimary }}>
                    {g.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="start_value"
              render={({ field }) => (
                <Input
                  label="Current Weight"
                  placeholder="70"
                  keyboardType="numeric"
                  value={field.value != null ? String(field.value) : ""}
                  onChangeText={(text) => field.onChange(text ? Number(text) : undefined)}
                  error={errors.start_value?.message}
                />
              )}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="target_value"
              render={({ field }) => (
                <Input
                  label="Target Weight"
                  placeholder="65"
                  keyboardType="numeric"
                  value={field.value != null ? String(field.value) : ""}
                  onChangeText={(text) => field.onChange(text ? Number(text) : undefined)}
                  error={errors.target_value?.message}
                />
              )}
            />
          </View>
        </View>

        <View>
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            Unit
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            {(["kg", "lb"] as const).map((u) => {
              const selected = watch("unit") === u;
              return (
                <Pressable
                  key={u}
                  onPress={() => setValue("unit", u)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    borderRadius: radius.md,
                    alignItems: "center",
                    backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.primary : colors.border
                  }}
                >
                  <Text variant="bodySemibold" style={{ color: selected ? "#FFFFFF" : colors.textPrimary }}>
                    {u.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            Target Deadline
          </Text>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              borderWidth: 1.5,
              borderColor: errors.deadline ? colors.danger : colors.border,
              paddingHorizontal: spacing.lg,
              height: 52
            }}
          >
            <Text variant="bodyLarge" color={deadline ? "primary" : "muted"}>
              {deadline || "Select date"}
            </Text>
            <Calendar size={20} color={colors.textMuted} />
          </Pressable>
          {errors.deadline ? (
            <Text variant="caption" color="danger" style={{ marginTop: spacing.xs }}>
              {errors.deadline.message}
            </Text>
          ) : null}
          {showDatePicker ? (
            <DateTimePicker
              value={deadline ? new Date(deadline) : new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === "ios");
                if (selectedDate) {
                  setValue("deadline", selectedDate.toISOString().split("T")[0], { shouldValidate: true });
                }
                if (event.type === "dismissed") {
                  setShowDatePicker(false);
                }
              }}
            />
          ) : null}
        </View>

        <Button label="Finish Setup" onPress={handleSubmit(onSubmit)} loading={submitting} style={{ marginTop: spacing.sm }} />
      </View>
    </Screen>
  );
}
