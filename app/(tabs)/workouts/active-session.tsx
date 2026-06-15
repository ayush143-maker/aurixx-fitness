import React, { useEffect, useState } from "react";
import { View, Pressable, ScrollView, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { X, Plus, Dumbbell } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Button, Card, EmptyState } from "@/components/ui";
import { ActiveSetRow } from "@/components/workouts/ActiveSetRow";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useWorkoutSessionStore } from "@/stores/workoutSessionStore";
import { useCreateWorkoutSession, useFinishWorkoutSession } from "@/hooks/useWorkouts";
import { useWorkoutPlanDetail } from "@/hooks/useWorkouts";
import { useLatestWeight } from "@/hooks/useProgress";
import { useElapsedSeconds } from "@/hooks/useElapsedSeconds";
import { formatDuration } from "@/utils/dateHelpers";
import { estimateCaloriesBurned } from "@/utils/calorieCalc";

export default function ActiveSessionScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const params = useLocalSearchParams<{ planId?: string; name?: string }>();
  const user = useAuthStore((s) => s.user);
  const profile = useUserStore((s) => s.profile);

  const session = useWorkoutSessionStore();
  const createSessionMutation = useCreateWorkoutSession(user?.id);
  const finishSessionMutation = useFinishWorkoutSession();
  const { data: planDetail } = useWorkoutPlanDetail(params.planId || undefined);
  const { data: latestWeight } = useLatestWeight(user?.id);

  const elapsed = useElapsedSeconds(session.startedAt);
  const [initializing, setInitializing] = useState(true);
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    if (session.isActive) {
      setInitializing(false);
      return;
    }
    if (!user) return;

    (async () => {
      const dbSession = await createSessionMutation.mutateAsync({
        planId: params.planId || null,
        name: params.name || "Workout"
      });
      session.startSession({ sessionId: dbSession.id, planId: params.planId || null, name: dbSession.name });

      if (planDetail) {
        for (const pe of planDetail.exercises) {
          if (pe.exercise) {
            session.addExerciseBlock(pe.exercise, pe.target_sets, pe.target_reps, pe.target_weight);
          }
        }
      }
      setInitializing(false);
    })();
  }, [user, planDetail]);

  const handleCancel = () => {
    Alert.alert("End Workout?", "Your progress for this session will be lost.", [
      { text: "Keep Going", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: () => {
          session.endSession();
          router.back();
        }
      }
    ]);
  };

  const handleFinish = async () => {
    if (!user) return;
    const allSets = session.blocks.flatMap((b) => b.sets);
    const completedSets = allSets.filter((s) => s.completed && s.reps && s.weight);

    if (completedSets.length === 0) {
      Toast.show({ type: "error", text1: "No sets completed", text2: "Complete at least one set to finish" });
      return;
    }

    setFinishing(true);
    try {
      const weightKg = latestWeight?.weight_kg ?? 70;
      const calories = estimateCaloriesBurned(elapsed, weightKg);

      const result = await finishSessionMutation.mutateAsync({
        sessionId: session.sessionId as string,
        durationSeconds: elapsed,
        caloriesBurned: calories,
        sets: completedSets.map((s) => ({
          exercise_id: s.exerciseId,
          set_number: s.setNumber,
          reps: parseInt(s.reps, 10) || 0,
          weight: parseFloat(s.weight) || 0,
          is_warmup: s.isWarmup
        })),
        userId: user.id
      });

      session.endSession();

      if (result.newRecordExerciseIds.length > 0) {
        Toast.show({ type: "success", text1: "New Personal Record! 🎉", text2: "+50 XP earned" });
      } else {
        Toast.show({ type: "success", text1: "Workout complete! +50 XP" });
      }

      router.replace("/(tabs)/dashboard");
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to save workout", text2: err instanceof Error ? err.message : undefined });
    } finally {
      setFinishing(false);
    }
  };

  if (initializing) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text variant="bodyLarge" color="secondary">
            Starting workout...
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <Pressable onPress={handleCancel} hitSlop={8}>
          <X size={24} color={colors.textPrimary} />
        </Pressable>
        <View style={{ alignItems: "center" }}>
          <Text variant="h3">{session.name}</Text>
          <Text variant="bodySemibold" color="accent">
            {formatDuration(elapsed)}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing["3xl"] }}>
        {session.blocks.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="No exercises added"
            description="Add an exercise to start logging sets"
          />
        ) : (
          session.blocks.map((block) => (
            <Card key={block.exercise.id} style={{ marginBottom: spacing.md }}>
              <Text variant="h3" style={{ marginBottom: spacing.sm }}>
                {block.exercise.name}
              </Text>
              {block.sets.map((set) => (
                <ActiveSetRow
                  key={set.id}
                  set={set}
                  onUpdate={(updates) => session.updateSet(block.exercise.id, set.id, updates)}
                  onToggleComplete={() => session.toggleSetCompleted(block.exercise.id, set.id)}
                  onRemove={() => session.removeSet(block.exercise.id, set.id)}
                />
              ))}
              <Pressable
                onPress={() => session.addSet(block.exercise.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                  marginTop: spacing.sm,
                  alignSelf: "flex-start"
                }}
              >
                <Plus size={16} color={colors.primary} />
                <Text variant="bodySemibold" color="accent">
                  Add Set
                </Text>
              </Pressable>
            </Card>
          ))
        )}

        <Button
          label="Add Exercise"
          variant="outline"
          onPress={() =>
            router.push({
              pathname: "/(tabs)/workouts/exercise-library",
              params: { addToSession: "1" }
            })
          }
          style={{ marginBottom: spacing.lg }}
        />

        <Button label="Finish Workout" onPress={handleFinish} loading={finishing} />
      </ScrollView>
    </Screen>
  );
}
