import React, { useState } from "react";
import { View, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, History, Trophy, ClipboardList } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Card, Button, Input, Modal, EmptyState, Skeleton } from "@/components/ui";
import { PlanCard } from "@/components/workouts/PlanCard";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useWorkoutPlans, useCreateWorkoutPlan } from "@/hooks/useWorkouts";
import { workoutPlanSchema, WorkoutPlanFormData } from "@/lib/validation";

export default function WorkoutsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const [modalVisible, setModalVisible] = useState(false);

  const { data: plans, isLoading } = useWorkoutPlans(user?.id);
  const createPlanMutation = useCreateWorkoutPlan(user?.id);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<WorkoutPlanFormData>({
    resolver: zodResolver(workoutPlanSchema),
    defaultValues: { name: "", description: "" }
  });

  const onCreate = async (data: WorkoutPlanFormData) => {
    try {
      const plan = await createPlanMutation.mutateAsync({ name: data.name, description: data.description });
      reset();
      setModalVisible(false);
      router.push(`/(tabs)/workouts/${plan.id}`);
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to create plan", text2: err instanceof Error ? err.message : undefined });
    }
  };

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <Text variant="display">Workouts</Text>
        <Pressable
          onPress={() => setModalVisible(true)}
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Plus size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: spacing.md, marginBottom: spacing.lg }}>
        <Pressable style={{ flex: 1 }} onPress={() => router.push("/(tabs)/workouts/history")}>
          <Card padding="md">
            <View style={{ alignItems: "center", gap: spacing.xs }}>
              <History size={22} color={colors.primary} />
              <Text variant="bodySemibold">History</Text>
            </View>
          </Card>
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => router.push("/(tabs)/workouts/exercise-library")}>
          <Card padding="md">
            <View style={{ alignItems: "center", gap: spacing.xs }}>
              <ClipboardList size={22} color={colors.accent} />
              <Text variant="bodySemibold">Exercises</Text>
            </View>
          </Card>
        </Pressable>
        <Pressable
          style={{ flex: 1 }}
          onPress={() =>
            router.push({ pathname: "/(tabs)/workouts/active-session", params: { planId: "", name: "Quick Workout" } })
          }
        >
          <Card padding="md">
            <View style={{ alignItems: "center", gap: spacing.xs }}>
              <Trophy size={22} color={colors.warning} />
              <Text variant="bodySemibold">Quick Start</Text>
            </View>
          </Card>
        </Pressable>
      </View>

      <Text variant="h3" style={{ marginBottom: spacing.md }}>
        Your Plans
      </Text>

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <PlanCard plan={item} onPress={() => router.push(`/(tabs)/workouts/${item.id}`)} />}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.md }}>
              <Skeleton height={72} />
              <Skeleton height={72} />
            </View>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No workout plans yet"
              description="Create a plan to organize your exercises and track your progress"
              actionLabel="Create Plan"
              onAction={() => setModalVisible(true)}
            />
          )
        }
      />

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="New Workout Plan">
        <View style={{ gap: spacing.lg }}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Input
                label="Plan Name"
                placeholder="Push Day"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.name?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <Input
                label="Description (optional)"
                placeholder="Chest, shoulders, triceps"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.description?.message}
              />
            )}
          />
          <Button label="Create Plan" onPress={handleSubmit(onCreate)} loading={createPlanMutation.isPending} />
        </View>
      </Modal>
    </Screen>
  );
}
