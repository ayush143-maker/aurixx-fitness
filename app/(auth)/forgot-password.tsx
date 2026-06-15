import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck } from "lucide-react-native";
import { Screen, Text, Input, Button } from "@/components/ui";
import { forgotPasswordSchema, ForgotPasswordFormData } from "@/lib/validation";
import { useAuth } from "@/hooks/useAuth";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const { sendPasswordReset, isLoading } = useAuth();
  const [sent, setSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" }
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    const { error } = await sendPasswordReset(data.email);
    if (!error) {
      setSubmittedEmail(data.email);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <Screen>
        <Pressable onPress={() => router.back()} style={{ marginTop: spacing.lg }} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, paddingHorizontal: spacing.xl }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: `${colors.accent}22`,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <MailCheck size={32} color={colors.accent} />
          </View>
          <Text variant="h2" style={{ textAlign: "center" }}>
            Check your email
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
            We sent a password reset link to {submittedEmail}. Follow the instructions to set a new password.
          </Text>
          <Button label="Back to Login" onPress={() => router.replace("/(auth)/login")} style={{ marginTop: spacing.md }} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Pressable onPress={() => router.back()} style={{ marginTop: spacing.lg, marginBottom: spacing.lg }} hitSlop={8}>
        <ArrowLeft size={24} color={colors.textPrimary} />
      </Pressable>

      <View style={{ marginBottom: spacing["2xl"] }}>
        <Text variant="display">Reset password</Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          Enter your email and we'll send you a link to reset your password
        </Text>
      </View>

      <View style={{ gap: spacing.lg }}>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Input
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.email?.message}
            />
          )}
        />

        <Button label="Send Reset Link" onPress={handleSubmit(onSubmit)} loading={isLoading} style={{ marginTop: spacing.sm }} />
      </View>
    </Screen>
  );
}
