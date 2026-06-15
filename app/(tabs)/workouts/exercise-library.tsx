import React, { useState } from "react";
import { View, Pressable, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Search } from "lucide-react-native";
import { Screen, Text, Input, EmptyState, Skeleton } from "@/components/ui";
import { ExerciseCard } from "@/components/workouts/ExerciseCard";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useExercises, useExerciseSearch } from "@/hooks/useExercises";
import { useAddExerciseToPlan } from "@/hooks/useWorkouts";
import { useWorkoutSessionStore } from "@/stores/workoutSessionStore";
import { Exercise, ExerciseCategory } from "@/types/database.types";
import { formatCategoryLabel } from "@/utils/formatters";
import Toast from "react-native-toast-message";

const CATEGORIES: ExerciseCategory[] = ["chest", "back", "legs", "shoulders", "arms", "core", "cardio", "full_body"];

export default function ExerciseLibraryScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const params = useLocalSearchParams<{ planId?: string; nextOrderIndex?: string; addToSession?: string }>();
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categoryExercises, isLoading: loadingCategory } = useExercises(selectedCategory ?? undefined);
  const { data: searchResults, isLoading: loadingSearch } = useExerciseSearch(searchQuery);
  const addExerciseMutation = useAddExerciseToPlan(params.planId);
  const addExerciseBlock = useWorkoutSessionStore((s) => s.addExerciseBlock);

  const isSearching = searchQuery.length > 0;
  const exercises = isSearching ? searchResults : categoryExercises;
  const isLoading = isSearching ? loadingSearch : loadingCategory;
  const isPickerMode = !!params.planId;
  const isSessionMode = params.addToSession === "1";

  const handleAddToSession = (exerciseId: string) => {
    const exercise = exercises?.find((e: Exercise) => e.id === exerciseId);
    if (!exercise) return;
    addExerciseBlock(exercise, 3, 10, null);
    router.back();
  };

  const handleAdd = async (exerciseId: string) => {
    const orderIndex = params.nextOrderIndex ? Number(params.nextOrderIndex) : 0;
    try {
      await addExerciseMutation.mutateAsync({
        exerciseId,
        orderIndex,
        targetSets: 3,
        targetReps: 10,
        targetWeight: null
      });
      Toast.show({ type: "success", text1: "Exercise added to plan" });
      router.back();
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to add exercise", text2: err instanceof Error ? err.message : undefined });
    }
  };

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2">{isPickerMode || isSessionMode ? "Add Exercise" : "Exercise Library"}</Text>
      </View>

      <Input
        placeholder="Search exercises..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        rightElement={<Search size={20} color={colors.textMuted} />}
      />

      {!isSearching ? (
        <View style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={["all", ...CATEGORIES]}
            keyExtractor={(item) => item}
            contentContainerStyle={{ gap: spacing.sm }}
            renderItem={({ item }) => {
              const isAll = item === "all";
              const isSelected = isAll ? selectedCategory === null : selectedCategory === item;
              return (
                <Pressable
                  onPress={() => setSelectedCategory(isAll ? null : (item as ExerciseCategory))}
                  style={{
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.sm,
                    borderRadius: radius.full,
                    backgroundColor: isSelected ? colors.primary : colors.surfaceAlt,
                    borderWidth: 1,
                    borderColor: isSelected ? colors.primary : colors.border
                  }}
                >
                  <Text variant="bodySemibold" style={{ color: isSelected ? "#FFFFFF" : colors.textPrimary }}>
                    {isAll ? "All" : formatCategoryLabel(item)}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
      ) : null}

      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id}
        style={{ marginTop: spacing.md }}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ExerciseCard
            exercise={item}
            onPress={
              isPickerMode
                ? () => handleAdd(item.id)
                : isSessionMode
                ? () => handleAddToSession(item.id)
                : () => router.push(`/(tabs)/workouts/exercise/${item.id}`)
            }
            onAdd={isPickerMode ? () => handleAdd(item.id) : isSessionMode ? () => handleAddToSession(item.id) : undefined}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={64} />
              <Skeleton height={64} />
              <Skeleton height={64} />
            </View>
          ) : (
            <EmptyState icon={Search} title="No exercises found" description="Try a different search term or category" />
          )
        }
      />
    </Screen>
  );
}
