import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getExercises, searchExercises, getExerciseById, createCustomExercise, getExerciseHistory } from "@/api/exercises";
import { ExerciseCategory } from "@/types/database.types";

export function useExercises(category?: ExerciseCategory) {
  return useQuery({
    queryKey: ["exercises", category ?? "all"],
    queryFn: () => getExercises(category)
  });
}

export function useExerciseSearch(query: string) {
  return useQuery({
    queryKey: ["exercise-search", query],
    queryFn: () => searchExercises(query),
    enabled: query.length > 0
  });
}

export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: ["exercise", id],
    queryFn: () => getExerciseById(id as string),
    enabled: !!id
  });
}

export function useExerciseHistory(userId: string | undefined, exerciseId: string | undefined) {
  return useQuery({
    queryKey: ["exercise-history", userId, exerciseId],
    queryFn: () => getExerciseHistory(userId as string, exerciseId as string),
    enabled: !!userId && !!exerciseId
  });
}

export function useCreateCustomExercise(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exercise: {
      name: string;
      category: ExerciseCategory;
      equipment?: string;
      muscle_groups: string[];
      instructions?: string;
    }) => createCustomExercise(userId as string, exercise),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
    }
  });
}
