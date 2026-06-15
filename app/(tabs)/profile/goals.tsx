import React, { useState } from "react";
import { View, Pressable, FlatList, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ArrowLeft, Plus, Target, Calendar, Trash2, CheckCircle } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Card, Button, Input, Modal, Badge, EmptyState, Skeleton } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useGoals, useCreateGoal, useUpdateGoalStatus, useDeleteGoal, useLatestWeight } from "@/hooks/useProgress";
import { goalSetupSchema, GoalSetupFormData } from "@/lib/validation";
import { calculateGoalProgress } from "@/api/goals";
import { Goal } from "@/types/database.types";
import { formatCategoryLabel } from "@/utils/formatters";
import { formatDateLong, todayISODate } from "@/utils/dateHelpers";

const GOAL_TYPES: Array<{ value: Goal["goal_type"]; label: string }> = [
  { value: "weight_loss", label: "Lose Weight" },
  { value: "weight_gain", label: "Gain Weight" },
  { value: "muscle_gain", label: "Build Muscle" },
  { value: "maintenance", label: "Maintain" }
];

export default function GoalsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { data: goals, isLoading } = useGoals(user?.id);
  const { data: latestWeight } = useLatestWeight(user?.id);
  const createGoalMutation = useCreateGoal(user?.id);
  const updateStatusMutation = useUpdateGoalStatus(user?.id);
  const deleteGoalMutation = useDeleteGoal(user?.id);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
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
    const startKg = latestWeight?.weight_kg ?? (data.unit === "lb" ? data.start_value / 2.20462 : data.start_value);
    const targetKg = data.unit === "lb" ? data.target_value / 2.20462 : data.target_value;

    try {
      await createGoalMutation.mutateAsync({
        goal_type: data.goal_type,
        start_value: startKg,
        target_value: targetKg,
        current_value: startKg,
        unit: "kg",
        deadline: data.deadline
      });
      reset();
      setModalVisible(false);
      Toast.show({ type: "success", text1: "Goal created" });
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to create goal", text2: err instanceof Error ? err.message : undefined });
    }
  };

  const handleComplete = (goalId: string) => {
    updateStatusMutation.mutate({ goalId, status: "completed" });
  };

  const handleDelete = (goalId: string) => {
    Alert.alert("Delete Goal", "This will permanently delete this goal.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteGoalMutation.mutate(goalId) }
    ]);
  };

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <ArrowLeft size={24} color={colors.textPrimary} />
          </Pressable>
          <Text variant="h2">Goals</Text>
        </View>
        <Pressable
          onPress={() => setModalVisible(true)}
          style={{
            width: 40,
            height: 40,
            borderRadius: radius.md,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Plus size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <FlatList
        data={goals}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => {
          const percent = calculateGoalProgress(item);
          return (
            <Card style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                    <Text variant="bodySemibold">{formatCategoryLabel(item.goal_type)}</Text>
                    {item.status !== "active" ? (
                      <Badge label={formatCategoryLabel(item.status)} variant={item.status === "completed" ? "success" : "neutral"} size="sm" />
                    ) : null}
                  </View>
                  <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                    {item.start_value} → {item.target_value} {item.unit}
                    {item.deadline ? ` · by ${formatDateLong(item.deadline)}` : ""}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", gap: spacing.md }}>
                  {item.status === "active" ? (
                    <Pressable onPress={() => handleComplete(item.id)} hitSlop={8}>
                      <CheckCircle size={20} color={colors.success} />
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                    <Trash2 size={20} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
              <View style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, overflow: "hidden" }}>
                <View style={{ height: "100%", width: `${percent}%`, backgroundColor: colors.primary, borderRadius: radius.full }} />
              </View>
              <Text variant="caption" color="secondary" style={{ marginTop: spacing.xs }}>
                {percent}% complete
              </Text>
            </Card>
          );
        }}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={100} />
              <Skeleton height={100} />
            </View>
          ) : (
            <EmptyState
              icon={Target}
              title="No goals yet"
              description="Set a goal to start tracking your progress toward it"
              actionLabel="Create Goal"
              onAction={() => setModalVisible(true)}
            />
          )
        }
      />

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="New Goal">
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
                    label="Current"
                    keyboardType="numeric"
                    value={field.value != null ? String(field.value) : ""}
                    onChangeText={(t) => field.onChange(t ? Number(t) : undefined)}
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
                    label="Target"
                    keyboardType="numeric"
                    value={field.value != null ? String(field.value) : ""}
                    onChangeText={(t) => field.onChange(t ? Number(t) : undefined)}
                    error={errors.target_value?.message}
                  />
                )}
              />
            </View>
          </View>

          <View>
            <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
              Deadline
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
            {showDatePicker ? (
              <DateTimePicker
                value={deadline ? new Date(deadline) : new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                minimumDate={new Date()}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === "ios");
                  if (selectedDate) setValue("deadline", selectedDate.toISOString().split("T")[0], { shouldValidate: true });
                  if (event.type === "dismissed") setShowDatePicker(false);
                }}
              />
            ) : null}
          </View>

          <Button label="Create Goal" onPress={handleSubmit(onSubmit)} loading={createGoalMutation.isPending} />
        </View>
      </Modal>
    </Screen>
  );
}
