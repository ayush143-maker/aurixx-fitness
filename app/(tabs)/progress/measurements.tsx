import React, { useState } from "react";
import { View, Pressable, FlatList, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Trash2, Ruler } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Card, Button, Input, Modal, EmptyState, Skeleton } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useBodyMeasurements, useLogMeasurements, useDeleteMeasurement } from "@/hooks/useProgress";
import { measurementSchema, MeasurementFormData } from "@/lib/validation";
import { formatDateLong, todayISODate } from "@/utils/dateHelpers";

const FIELDS: Array<{ key: keyof MeasurementFormData; label: string }> = [
  { key: "chest_cm", label: "Chest (cm)" },
  { key: "waist_cm", label: "Waist (cm)" },
  { key: "hips_cm", label: "Hips (cm)" },
  { key: "bicep_cm", label: "Bicep (cm)" },
  { key: "thigh_cm", label: "Thigh (cm)" }
];

export default function MeasurementsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const [modalVisible, setModalVisible] = useState(false);

  const { data: measurements, isLoading } = useBodyMeasurements(user?.id);
  const logMutation = useLogMeasurements(user?.id);
  const deleteMutation = useDeleteMeasurement(user?.id);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<MeasurementFormData>({
    resolver: zodResolver(measurementSchema),
    defaultValues: { chest_cm: null, waist_cm: null, hips_cm: null, bicep_cm: null, thigh_cm: null }
  });

  const onSubmit = async (data: MeasurementFormData) => {
    const hasValue = Object.values(data).some((v) => v != null);
    if (!hasValue) {
      Toast.show({ type: "error", text1: "Enter at least one measurement" });
      return;
    }
    try {
      await logMutation.mutateAsync({ loggedAt: todayISODate(), measurements: data });
      reset({ chest_cm: null, waist_cm: null, hips_cm: null, bicep_cm: null, thigh_cm: null });
      setModalVisible(false);
      Toast.show({ type: "success", text1: "Measurements logged" });
    } catch (err) {
      Toast.show({ type: "error", text1: "Failed to save", text2: err instanceof Error ? err.message : undefined });
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Entry", "Remove this measurement entry?", [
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
          <Text variant="h2">Measurements</Text>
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
        data={measurements}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: spacing.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.sm }}>
              <Text variant="bodySemibold">{formatDateLong(item.logged_at)}</Text>
              <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.lg }}>
              {FIELDS.map((f) => {
                const value = item[f.key as keyof typeof item] as number | null;
                if (value == null) return null;
                return (
                  <View key={f.key}>
                    <Text variant="h3">{value}cm</Text>
                    <Text variant="caption" color="secondary">
                      {f.label.replace(" (cm)", "")}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <Skeleton height={90} />
              <Skeleton height={90} />
            </View>
          ) : (
            <EmptyState
              icon={Ruler}
              title="No measurements yet"
              description="Track your body measurements to see how your physique changes over time"
              actionLabel="Log Measurements"
              onAction={() => setModalVisible(true)}
            />
          )
        }
      />

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="Log Measurements">
        <View style={{ gap: spacing.md }}>
          {FIELDS.map((f) => (
            <Controller
              key={f.key}
              control={control}
              name={f.key}
              render={({ field }) => (
                <Input
                  label={f.label}
                  placeholder="—"
                  keyboardType="numeric"
                  value={field.value != null ? String(field.value) : ""}
                  onChangeText={(t) => field.onChange(t ? Number(t) : null)}
                  error={errors[f.key]?.message as string | undefined}
                />
              )}
            />
          ))}
          <Button label="Save" onPress={handleSubmit(onSubmit)} loading={logMutation.isPending} />
        </View>
      </Modal>
    </Screen>
  );
}
