import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addExerciseToPlan,
  completeWorkoutSession,
  createWorkoutPlan,
  createWorkoutSession,
  deleteWorkoutPlan,
  deleteWorkoutSession,
  getPersonalRecords,
  getSessionSets,
  getTodayWorkoutCount,
  getWorkoutHistory,
  getWorkoutPlanDetail,
  getWorkoutPlans,
  insertWorkoutSets,
  maybeUpdatePersonalRecord,
  removeExerciseFromPlan,
  updateWorkoutPlan
} from "@/api/workouts";

export function useWorkoutPlans(userId: string | undefined) {
  return useQuery({
    queryKey: ["workout-plans", userId],
    queryFn: () => getWorkoutPlans(userId as string),
    enabled: !!userId
  });
}

export function useWorkoutPlanDetail(planId: string | undefined) {
  return useQuery({
    queryKey: ["workout-plan-detail", planId],
    queryFn: () => getWorkoutPlanDetail(planId as string),
    enabled: !!planId
  });
}

export function useCreateWorkoutPlan(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      createWorkoutPlan(userId as string, name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-plans", userId] });
    }
  });
}

export function useUpdateWorkoutPlan(planId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: { name?: string; description?: string | null }) =>
      updateWorkoutPlan(planId as string, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-plan-detail", planId] });
      queryClient.invalidateQueries({ queryKey: ["workout-plans"] });
    }
  });
}

export function useDeleteWorkoutPlan(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) => deleteWorkoutPlan(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-plans", userId] });
    }
  });
}

export function useAddExerciseToPlan(planId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      exerciseId,
      orderIndex,
      targetSets,
      targetReps,
      targetWeight
    }: {
      exerciseId: string;
      orderIndex: number;
      targetSets: number;
      targetReps: number;
      targetWeight: number | null;
    }) => addExerciseToPlan(planId as string, exerciseId, orderIndex, targetSets, targetReps, targetWeight),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-plan-detail", planId] });
    }
  });
}

export function useRemoveExerciseFromPlan(planId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planExerciseId: string) => removeExerciseFromPlan(planExerciseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-plan-detail", planId] });
    }
  });
}

export function useWorkoutHistory(userId: string | undefined) {
  return useQuery({
    queryKey: ["workout-history", userId],
    queryFn: () => getWorkoutHistory(userId as string),
    enabled: !!userId
  });
}

export function useSessionSets(sessionId: string | undefined) {
  return useQuery({
    queryKey: ["session-sets", sessionId],
    queryFn: () => getSessionSets(sessionId as string),
    enabled: !!sessionId
  });
}

export function usePersonalRecords(userId: string | undefined) {
  return useQuery({
    queryKey: ["personal-records", userId],
    queryFn: () => getPersonalRecords(userId as string),
    enabled: !!userId
  });
}

export function useTodayWorkoutCount(userId: string | undefined) {
  return useQuery({
    queryKey: ["today-workout-count", userId],
    queryFn: () => getTodayWorkoutCount(userId as string),
    enabled: !!userId
  });
}

export function useCreateWorkoutSession(userId: string | undefined) {
  return useMutation({
    mutationFn: ({ planId, name }: { planId: string | null; name: string }) =>
      createWorkoutSession(userId as string, planId, name)
  });
}

interface FinishSessionParams {
  sessionId: string;
  durationSeconds: number;
  caloriesBurned: number;
  notes?: string;
  sets: Array<{
    exercise_id: string;
    set_number: number;
    reps: number;
    weight: number;
    is_warmup: boolean;
  }>;
  userId: string;
}

export function useFinishWorkoutSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: FinishSessionParams) => {
      const session = await completeWorkoutSession(
        params.sessionId,
        params.durationSeconds,
        params.caloriesBurned,
        params.notes
      );

      await insertWorkoutSets(
        params.sets.map((s) => ({ ...s, session_id: params.sessionId }))
      );

      // Compute and persist personal records per exercise
      const byExercise = new Map<string, { maxWeight: number; maxReps: number; totalVolume: number }>();
      for (const s of params.sets) {
        if (s.is_warmup) continue;
        const existing = byExercise.get(s.exercise_id) ?? { maxWeight: 0, maxReps: 0, totalVolume: 0 };
        existing.maxWeight = Math.max(existing.maxWeight, s.weight);
        existing.maxReps = Math.max(existing.maxReps, s.reps);
        existing.totalVolume += s.weight * s.reps;
        byExercise.set(s.exercise_id, existing);
      }

      const newRecords: string[] = [];
      for (const [exerciseId, stats] of byExercise.entries()) {
        const isNewWeight = await maybeUpdatePersonalRecord(
          params.userId,
          exerciseId,
          "max_weight",
          stats.maxWeight,
          params.sessionId
        );
        const isNewVolume = await maybeUpdatePersonalRecord(
          params.userId,
          exerciseId,
          "max_volume",
          stats.totalVolume,
          params.sessionId
        );
        if (isNewWeight || isNewVolume) newRecords.push(exerciseId);
      }

      return { session, newRecordExerciseIds: newRecords };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-history"] });
      queryClient.invalidateQueries({ queryKey: ["personal-records"] });
      queryClient.invalidateQueries({ queryKey: ["today-workout-count"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["today-quests"] });
    }
  });
}

export function useDeleteWorkoutSession(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => deleteWorkoutSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-history", userId] });
    }
  });
}
