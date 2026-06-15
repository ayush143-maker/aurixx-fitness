import React, { useState } from "react";
import { View, Pressable, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Search, Plus } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Input, Card, Button, Modal, EmptyState, Skeleton } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useFoodItems, useAddNutritionLog, useCreateCustomFood } from "@/hooks/useNutrition";
import { customFoodSchema, CustomFoodFormData } from "@/lib/validation";
import { FoodItem, NutritionLog } from "@/types/database.types";
import { todayISODate } from "@/utils/dateHelpers";

export default function AddFoodScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const params = useLocalSearchParams<{ mealType?: string }>();
  const user = useAuthStore((s) => s.user);
  const today = todayISODate();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const mealType = (params.mealType as NutritionLog["meal_type"]) ?? "snack";

  const { data: foods, isLoading } = useFoodItems(searchQuery);
  const addLogMutation = useAddNutritionLog(user?.id, today);
  const createFoodMutation = useCreateCustomFood(user?.id);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CustomFoodFormData>({
    resolver: zodResolver(customFoodSchema),
    defaultValues: { name: "", calories_per_unit: 0, protein_g: 0, carbs_g: 0, fat_g: 0, unit_label: "serving" }
  });

  const handleLog = async () => {
    if (!selectedFood) return;
    const qty = parseFloat(quantity) || 1;
    try {
      await addLogMutation.mutateAsync({ foodId: selectedFood.id, quantity: qty, mealType });
      Toast.show({ type: "success", text1: "Food logged" });
      router.back();
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to log food", text2: err instanceof Error ? err.message : undefined });
    }
  };

  const handleCreateFood = async (data: CustomFoodFormData) => {
    try {
      const food = await createFoodMutation.mutateAsync(data);
      setCreateModalVisible(false);
      reset();
      setSelectedFood(food);
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to create food", text2: err instanceof Error ? err.message : undefined });
    }
  };

  if (selectedFood) {
    const qty = parseFloat(quantity) || 0;
    return (
      <Screen edges={["top", "left", "right"]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
          <Pressable onPress={() => setSelectedFood(null)} hitSlop={8}>
            <X size={24} color={colors.textPrimary} />
          </Pressable>
          <Text variant="h2">Log Food</Text>
          <View style={{ width: 24 }} />
        </View>

        <Card style={{ marginBottom: spacing.lg }}>
          <Text variant="h3">{selectedFood.name}</Text>
          <Text variant="body" color="secondary" style={{ marginTop: spacing.xs }}>
            Per {selectedFood.unit_label}: {selectedFood.calories_per_unit} kcal · {selectedFood.protein_g}g protein ·{" "}
            {selectedFood.carbs_g}g carbs · {selectedFood.fat_g}g fat
          </Text>
        </Card>

        <Input
          label={`Quantity (${selectedFood.unit_label})`}
          placeholder="1"
          keyboardType="numeric"
          value={quantity}
          onChangeText={setQuantity}
        />

        <Card style={{ marginTop: spacing.lg, marginBottom: spacing.lg }}>
          <Text variant="bodySemibold" style={{ marginBottom: spacing.xs }}>
            Total
          </Text>
          <Text variant="body" color="secondary">
            {Math.round(selectedFood.calories_per_unit * qty)} kcal ·{" "}
            {Math.round(selectedFood.protein_g * qty)}g protein · {Math.round(selectedFood.carbs_g * qty)}g carbs ·{" "}
            {Math.round(selectedFood.fat_g * qty)}g fat
          </Text>
        </Card>

        <Button label="Log Food" onPress={handleLog} loading={addLogMutation.isPending} />
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <X size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2">Add Food</Text>
        <Pressable onPress={() => setCreateModalVisible(true)} hitSlop={8}>
          <Plus size={24} color={colors.primary} />
        </Pressable>
      </View>

      <Input
        placeholder="Search foods..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        rightElement={<Search size={20} color={colors.textMuted} />}
      />

      <FlatList
        data={foods}
        keyExtractor={(item) => item.id}
        style={{ marginTop: spacing.md }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelectedFood(item)}>
            <Card style={{ marginBottom: spacing.sm }} padding="md">
              <Text variant="bodySemibold">{item.name}</Text>
              <Text variant="caption" color="secondary">
                {item.calories_per_unit} kcal per {item.unit_label} · P{item.protein_g} C{item.carbs_g} F{item.fat_g}
              </Text>
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={60} />
              <Skeleton height={60} />
            </View>
          ) : (
            <EmptyState
              icon={Search}
              title="No foods found"
              description="Try a different search or add a custom food"
              actionLabel="Add Custom Food"
              onAction={() => setCreateModalVisible(true)}
            />
          )
        }
      />

      <Modal visible={createModalVisible} onClose={() => setCreateModalVisible(false)} title="Custom Food">
        <View style={{ gap: spacing.md }}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Input label="Name" placeholder="Grilled Chicken" value={field.value} onChangeText={field.onChange} error={errors.name?.message} />
            )}
          />
          <Controller
            control={control}
            name="unit_label"
            render={({ field }) => (
              <Input label="Serving Unit" placeholder="100g, 1 cup, etc." value={field.value} onChangeText={field.onChange} error={errors.unit_label?.message} />
            )}
          />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="calories_per_unit"
                render={({ field }) => (
                  <Input
                    label="Calories"
                    keyboardType="numeric"
                    value={String(field.value)}
                    onChangeText={(t) => field.onChange(Number(t) || 0)}
                    error={errors.calories_per_unit?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="protein_g"
                render={({ field }) => (
                  <Input
                    label="Protein (g)"
                    keyboardType="numeric"
                    value={String(field.value)}
                    onChangeText={(t) => field.onChange(Number(t) || 0)}
                    error={errors.protein_g?.message}
                  />
                )}
              />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="carbs_g"
                render={({ field }) => (
                  <Input
                    label="Carbs (g)"
                    keyboardType="numeric"
                    value={String(field.value)}
                    onChangeText={(t) => field.onChange(Number(t) || 0)}
                    error={errors.carbs_g?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="fat_g"
                render={({ field }) => (
                  <Input
                    label="Fat (g)"
                    keyboardType="numeric"
                    value={String(field.value)}
                    onChangeText={(t) => field.onChange(Number(t) || 0)}
                    error={errors.fat_g?.message}
                  />
                )}
              />
            </View>
          </View>
          <Button label="Create Food" onPress={handleSubmit(handleCreateFood)} loading={createFoodMutation.isPending} />
        </View>
      </Modal>
    </Screen>
  );
}
