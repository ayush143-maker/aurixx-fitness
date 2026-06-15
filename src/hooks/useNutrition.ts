import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addNutritionLog,
  addWaterLog,
  createCustomFood,
  deleteNutritionLog,
  deleteWaterLog,
  getFoodItems,
  getNutritionLogsForDate,
  getWaterLogsForDate
} from "@/api/nutrition";
import { NutritionLog } from "@/types/database.types";

export function useFoodItems(searchQuery?: string) {
  return useQuery({
    queryKey: ["food-items", searchQuery ?? ""],
    queryFn: () => getFoodItems(searchQuery)
  });
}

export function useNutritionLogs(userId: string | undefined, date: string) {
  return useQuery({
    queryKey: ["nutrition-logs", userId, date],
    queryFn: () => getNutritionLogsForDate(userId as string, date),
    enabled: !!userId
  });
}

export function useWaterLogs(userId: string | undefined, date: string) {
  return useQuery({
    queryKey: ["water-logs", userId, date],
    queryFn: () => getWaterLogsForDate(userId as string, date),
    enabled: !!userId
  });
}

export function useAddNutritionLog(userId: string | undefined, date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      foodId,
      quantity,
      mealType
    }: {
      foodId: string;
      quantity: number;
      mealType: NutritionLog["meal_type"];
    }) => addNutritionLog(userId as string, foodId, quantity, mealType, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nutrition-logs", userId, date] });
    }
  });
}

export function useDeleteNutritionLog(userId: string | undefined, date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNutritionLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nutrition-logs", userId, date] });
    }
  });
}

export function useAddWaterLog(userId: string | undefined, date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amountMl: number) => addWaterLog(userId as string, amountMl, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["water-logs", userId, date] });
      queryClient.invalidateQueries({ queryKey: ["today-quests", userId] });
    }
  });
}

export function useDeleteWaterLog(userId: string | undefined, date: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWaterLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["water-logs", userId, date] });
    }
  });
}

export function useCreateCustomFood(userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (food: {
      name: string;
      calories_per_unit: number;
      protein_g: number;
      carbs_g: number;
      fat_g: number;
      unit_label: string;
    }) => createCustomFood(userId as string, food),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["food-items"] });
    }
  });
}
