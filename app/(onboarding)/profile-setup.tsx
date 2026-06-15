import React, { useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { Screen, Text, Input, Button } from "@/components/ui";
import { profileSetupSchema, ProfileSetupFormData } from "@/lib/validation";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";

const GENDERS: Array<{ value: "male" | "female" | "other"; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" }
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const setProfileInfo = useOnboardingStore((s) => s.setProfileInfo);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ProfileSetupFormData>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      full_name: "",
      date_of_birth: "",
      gender: "male",
      height_cm: undefined as unknown as number
    }
  });

  const dob = watch("date_of_birth");
  const gender = watch("gender");

  const onSubmit = (data: ProfileSetupFormData) => {
    setProfileInfo(data);
    router.push("/(onboarding)/activity-level");
  };

  return (
    <Screen scroll>
      <View style={{ marginTop: spacing["2xl"], marginBottom: spacing["2xl"] }}>
        <Text variant="caption" color="accent">
          Step 1 of 3
        </Text>
        <Text variant="display" style={{ marginTop: spacing.xs }}>
          Tell us about you
        </Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          This helps us personalize your fitness experience
        </Text>
      </View>

      <View style={{ gap: spacing.lg }}>
        <Controller
          control={control}
          name="full_name"
          render={({ field }) => (
            <Input
              label="Full Name"
              placeholder="Jane Doe"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.full_name?.message}
            />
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
              borderColor: errors.date_of_birth ? colors.danger : colors.border,
              paddingHorizontal: spacing.lg,
              height: 52
            }}
          >
            <Text variant="bodyLarge" color={dob ? "primary" : "muted"}>
              {dob || "Select date"}
            </Text>
            <Calendar size={20} color={colors.textMuted} />
          </Pressable>
          {errors.date_of_birth ? (
            <Text variant="caption" color="danger" style={{ marginTop: spacing.xs }}>
              {errors.date_of_birth.message}
            </Text>
          ) : null}
          {showDatePicker ? (
            <DateTimePicker
              value={dob ? new Date(dob) : new Date(2000, 0, 1)}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              maximumDate={new Date()}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === "ios");
                if (selectedDate) {
                  setValue("date_of_birth", selectedDate.toISOString().split("T")[0], { shouldValidate: true });
                }
                if (event.type === "dismissed") {
                  setShowDatePicker(false);
                }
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
                  onPress={() => setValue("gender", g.value, { shouldValidate: true })}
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
              placeholder="175"
              keyboardType="numeric"
              value={field.value != null ? String(field.value) : ""}
              onChangeText={(text) => field.onChange(text ? Number(text) : undefined)}
              error={errors.height_cm?.message}
            />
          )}
        />

        <Button label="Continue" onPress={handleSubmit(onSubmit)} style={{ marginTop: spacing.sm }} />
      </View>
    </Screen>
  );
}
