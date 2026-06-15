import React, { useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { X, Calendar } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Input, Button } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { Profile } from "@/types/database.types";

const editSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Too long")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores"),
  date_of_birth: z.string().min(1, "Required"),
  height_cm: z.number({ invalid_type_error: "Required" }).min(50).max(300),
  gender: z.enum(["male", "female", "other"])
});
type EditFormData = z.infer<typeof editSchema>;

const GENDERS: Array<{ value: "male" | "female" | "other"; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" }
];

export default function EditProfileScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      full_name: profile?.full_name ?? "",
      username: profile?.username ?? "",
      date_of_birth: profile?.date_of_birth ?? "",
      height_cm: profile?.height_cm ?? (undefined as unknown as number),
      gender: (profile?.gender ?? "male") as "male" | "female" | "other"
    }
  });

  const dob = watch("date_of_birth");
  const gender = watch("gender");

  const onSubmit = async (data: EditFormData) => {
    if (!user) return;
    setSubmitting(true);
    const updates: Partial<Profile> = {
      full_name: data.full_name,
      username: data.username,
      date_of_birth: data.date_of_birth,
      height_cm: data.height_cm,
      gender: data.gender
    };
    const { error } = await updateProfile(user.id, updates);
    setSubmitting(false);
    if (error) {
      Toast.show({ type: "error", text1: "Failed to update profile", text2: error });
    } else {
      Toast.show({ type: "success", text1: "Profile updated" });
      router.back();
    }
  };

  return (
    <Screen scroll edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
        <Text variant="h2">Edit Profile</Text>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <X size={24} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={{ gap: spacing.lg }}>
        <Controller
          control={control}
          name="full_name"
          render={({ field }) => (
            <Input label="Full Name" value={field.value} onChangeText={field.onChange} error={errors.full_name?.message} />
          )}
        />
        <Controller
          control={control}
          name="username"
          render={({ field }) => (
            <Input label="Username" autoCapitalize="none" value={field.value} onChangeText={field.onChange} error={errors.username?.message} />
          )}
        />

        <View>
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            Date of Birth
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
            <Text variant="bodyLarge">{dob || "Select date"}</Text>
            <Calendar size={20} color={colors.textMuted} />
          </Pressable>
          {showDatePicker ? (
            <DateTimePicker
              value={dob ? new Date(dob) : new Date(2000, 0, 1)}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === "ios");
                if (selectedDate) setValue("date_of_birth", selectedDate.toISOString().split("T")[0]);
                if (event.type === "dismissed") setShowDatePicker(false);
              }}
            />
          ) : null}
        </View>

        <View>
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            Gender
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            {GENDERS.map((g) => {
              const selected = gender === g.value;
              return (
                <Pressable
                  key={g.value}
                  onPress={() => setValue("gender", g.value)}
                  style={{
                    flex: 1,
                    paddingVertical: spacing.md,
                    borderRadius: radius.md,
                    alignItems: "center",
                    backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.primary : colors.border
                  }}
                >
                  <Text variant="bodySemibold" style={{ color: selected ? "#FFFFFF" : colors.textPrimary }}>
                    {g.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Controller
          control={control}
          name="height_cm"
          render={({ field }) => (
            <Input
              label="Height (cm)"
              keyboardType="numeric"
              value={field.value != null ? String(field.value) : ""}
              onChangeText={(t) => field.onChange(t ? Number(t) : undefined)}
              error={errors.height_cm?.message}
            />
          )}
        />

        <Button label="Save Changes" onPress={handleSubmit(onSubmit)} loading={submitting} />
      </View>
    </Screen>
  );
}
