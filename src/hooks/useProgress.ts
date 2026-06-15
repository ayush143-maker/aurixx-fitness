import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteBodyMeasurement,
  deleteWeightLog,
  getBodyMeasurements,
  getLatestWeight,
  getWeightLogs,
  upsertBodyMeasurement,
  upsertWeightLog
} from "@/api/progress";
import { getActiveGoal, createGoal, updateGoalStatus, deleteGoal, getGoals } from "@/api/goals";
import { Goal } from "@/types/database.types";

export function useWeightLogs(userId: string | undefined) {
  return useQuery({
    queryKey: ["weight-logs", userId],
    queryFn: () => getWeightLogs(userId as string),
    enabled: !!userId
  });
}

export function useLatestWeight(userId: string | undefined) {
  return useQuery({
    queryKey: ["latest-weight", userId],
    queryFn: () => getLatestWeight(userId as string),
    enabled: !!userId
  });
}

export function useLogWeight(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ weightKg, loggedAt, notes }: { weightKg: number; loggedAt: string; notes?: string }) =>
      upsertWeightLog(userId as string, weightKg, loggedAt, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["weight-logs", userId] });
      queryClient.invalidateQueries({ queryKey: ["latest-weight", userId] });
      queryClient.invalidateQueries({ queryKey: ["today-quests", userId] });
      queryClient.invalidateQueries({ queryKey: ["active-goal", userId] });
      queryClient.invalidateQueries({ queryKey: ["goals", userId] });
    }
  });
}

export function useDeleteWeightLog(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWeightLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["weight-logs", userId] });
      queryClient.invalidateQueries({ queryKey: ["latest-weight", userId] });
    }
  });
}

export function useBodyMeasurements(userId: string | undefined) {
  return useQuery({
    queryKey: ["body-measurements", userId],
    queryFn: () => getBodyMeasurements(userId as string),
    enabled: !!userId
  });
}

export function useLogMeasurements(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      loggedAt,
      measurements
    }: {
      loggedAt: string;
      measurements: {
        chest_cm?: number | null;
        waist_cm?: number | null;
        hips_cm?: number | null;
        bicep_cm?: number | null;
        thigh_cm?: number | null;
      };
    }) => upsertBodyMeasurement(userId as string, loggedAt, measurements),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["body-measurements", userId] });
    }
  });
}

export function useDeleteMeasurement(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBodyMeasurement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["body-measurements", userId] });
    }
  });
}

export function useGoals(userId: string | undefined) {
  return useQuery({
    queryKey: ["goals", userId],
    queryFn: () => getGoals(userId as string),
    enabled: !!userId
  });
}

export function useActiveGoal(userId: string | undefined) {
  return useQuery({
    queryKey: ["active-goal", userId],
    queryFn: () => getActiveGoal(userId as string),
    enabled: !!userId
  });
}

export function useCreateGoal(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (goal: {
      goal_type: Goal["goal_type"];
      start_value: number;
      target_value: number;
      current_value: number;
      unit: string;
      deadline: string;
    }) => createGoal(userId as string, goal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", userId] });
      queryClient.invalidateQueries({ queryKey: ["active-goal", userId] });
    }
  });
}

export function useUpdateGoalStatus(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ goalId, status }: { goalId: string; status: Goal["status"] }) =>
      updateGoalStatus(goalId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", userId] });
      queryClient.invalidateQueries({ queryKey: ["active-goal", userId] });
    }
  });
}

export function useDeleteGoal(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (goalId: string) => deleteGoal(goalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals", userId] });
      queryClient.invalidateQueries({ queryKey: ["active-goal", userId] });
    }
  });
}
