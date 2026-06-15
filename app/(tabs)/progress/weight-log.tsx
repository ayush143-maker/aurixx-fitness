import React, { useState } from "react";
import { View, Pressable, FlatList, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ArrowLeft, Plus, Trash2, Calendar, Scale } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Card, Button, Input, Modal, EmptyState, Skeleton } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useWeightLogs, useLogWeight, useDeleteWeightLog } from "@/hooks/useProgress";
import { weightLogSchema, WeightLogFormData } from "@/lib/validation";
import { formatDateLong, todayISODate } from "@/utils/dateHelpers";
import { formatWeight as fmtWeight } from "@/utils/formatters";

export default function WeightLogScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { data: logs, isLoading } = useWeightLogs(user?.id);
  const logWeightMutation = useLogWeight(user?.id);
  const deleteMutation = useDeleteWeightLog(user?.id);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<WeightLogFormData & { logged_at: string }>({
    resolver: zodResolver(weightLogSchema) as any,
    defaultValues: { weight_kg: undefined as unknown as number, notes: "", logged_at: todayISODate() }
  });

  const loggedAt = watch("logged_at");

  const onSubmit = async (data: WeightLogFormData & { logged_at: string }) => {
    try {
      await logWeightMutation.mutateAsync({ weightKg: data.weight_kg, loggedAt: data.logged_at, notes: data.notes });
      reset({ weight_kg: undefined as unknown as number, notes: "", logged_at: todayISODate() });
      setModalVisible(false);
      Toast.show({ type: "success", text1: "Weight logged" });
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to log weight", text2: err instanceof Error ? err.message : undefined });
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Entry", "Remove this weight log entry?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteMutation.mutate(id) }
    ]);
  };

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <ArrowLeft size={24} color={colors.textPrimary} />
          </Pressable>
          <Text variant="h2">Weight Log</Text>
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
        data={logs}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: spacing.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View>
                <Text variant="h3">{fmtWeight(item.weight_kg)}</Text>
                <Text variant="caption" color="secondary">
                  {formatDateLong(item.logged_at)}
                </Text>
                {item.notes ? (
                  <Text variant="caption" color="muted" style={{ marginTop: 2 }}>
                    {item.notes}
                  </Text>
                ) : null}
              </View>
              <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            </View>
          </Card>
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={70} />
              <Skeleton height={70} />
            </View>
          ) : (
            <EmptyState
              icon={Scale}
              title="No weight logs yet"
              description="Start tracking your weight to see trends over time"
              actionLabel="Log Weight"
              onAction={() => setModalVisible(true)}
            />
          )
        }
      />

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Log Weight">
        <View style={{ gap: spacing.lg }}>
          <Controller
            control={control}
            name="weight_kg"
            render={({ field }) => (
              <Input
                label="Weight (kg)"
                placeholder="70.5"
                keyboardType="numeric"
                value={field.value != null ? String(field.value) : ""}
                onChangeText={(t) => field.onChange(t ? Number(t) : undefined)}
                error={errors.weight_kg?.message}
              />
            )}
          />

          <View>
            <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
              Date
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
                borderColor: colors.border,
                paddingHorizontal: spacing.lg,
                height: 52
              }}
            >
              <Text variant="bodyLarge">{formatDateLong(loggedAt)}</Text>
              <Calendar size={20} color={colors.textMuted} />
            </Pressable>
            {showDatePicker ? (
              <DateTimePicker
                value={new Date(loggedAt)}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                maximumDate={new Date()}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === "ios");
                  if (selectedDate) {
                    setValue("logged_at", selectedDate.toISOString().split("T")[0]);
                  }
                  if (event.type === "dismissed") setShowDatePicker(false);
                }}
              />
            ) : null}
          </View>

          <Controller
            control={control}
            name="notes"
            render={({ field }) => (
              <Input label="Notes (optional)" placeholder="How are you feeling?" value={field.value} onChangeText={field.onChange} error={errors.notes?.message} />
            )}
          />

          <Button label="Save" onPress={handleSubmit(onSubmit)} loading={logWeightMutation.isPending} />
        </View>
      </Modal>
    </Screen>
  );
}
