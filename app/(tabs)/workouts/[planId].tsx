import React, { useState } from "react";
import { View, Pressable, FlatList, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Trash2, ClipboardList } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Button, EmptyState, Skeleton } from "@/components/ui";
import { PlanExerciseRow } from "@/components/workouts/PlanExerciseRow";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import {
  useWorkoutPlanDetail,
  useRemoveExerciseFromPlan,
  useDeleteWorkoutPlan
} from "@/hooks/useWorkouts";
import { useAuthStore } from "@/stores/authStore";
import { useQueryClient } from "@tanstack/react-query";

export default function PlanDetailScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const { data, isLoading } = useWorkoutPlanDetail(planId);
  const removeExerciseMutation = useRemoveExerciseFromPlan(planId);
  const deletePlanMutation = useDeleteWorkoutPlan(user?.id);

  const onUpdated = () => {
    queryClient.invalidateQueries({ queryKey: ["workout-plan-detail", planId] });
  };

  const handleRemove = async (planExerciseId: string) => {
    try {
      await removeExerciseMutation.mutateAsync(planExerciseId);
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to remove exercise" });
    }
  };

  const handleDeletePlan = () => {
    Alert.alert("Delete Plan", "This will permanently delete this workout plan.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deletePlanMutation.mutateAsync(planId);
            router.back();
          } catch (err) {
            Toast.show({ type: "error", text1: "Failed to delete plan" });
          }
        }
      }
    ]);
  };

  const handleStart = () => {
    router.push({
      pathname: "/(tabs)/workouts/active-session",
      params: { planId, name: data?.plan.name ?? "Workout" }
    });
  };

  const nextOrderIndex = (data?.exercises.length ?? 0);

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2" style={{ flex: 1 }} numberOfLines={1}>
          {isLoading ? "Loading..." : data?.plan.name}
        </Text>
        <Pressable onPress={handleDeletePlan} hitSlop={8}>
          <Trash2 size={20} color={colors.danger} />
        </Pressable>
      </View>

      {data?.plan.description ? (
        <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
          {data.plan.description}
        </Text>
      ) : null}

      <FlatList
        data={data?.exercises ?? []}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => (
          <PlanExerciseRow planExercise={item} onRemove={() => handleRemove(item.id)} onUpdated={onUpdated} />
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={84} />
              <Skeleton height={84} />
            </View>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No exercises yet"
              description="Add exercises to build out this workout plan"
            />
          )
        }
      />

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <Button
          label="Add Exercise"
          variant="outline"
          onPress={() =>
            router.push({
              pathname: "/(tabs)/workouts/exercise-library",
              params: { planId, nextOrderIndex: String(nextOrderIndex) }
            })
          }
        />
        {data && data.exercises.length > 0 ? (
          <Button label="Start Workout" onPress={handleStart} />
        ) : null}
      </View>
    </Screen>
  );
}
