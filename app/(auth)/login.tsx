import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Toast from "react-native-toast-message";
import { Screen, Text, Input, Button } from "@/components/ui";
import { loginSchema, LoginFormData } from "@/lib/validation";
import { useAuth } from "@/hooks/useAuth";
import { spacing } from "@/theme/spacing";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, isLoading } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  const onSubmit = async (data: LoginFormData) => {
    const { error } = await signIn(data.email, data.password);
    if (error) {
      Toast.show({ type: "error", text1: "Login failed", text2: error });
    }
  };

  return (
    <Screen scroll>
      <View style={{ marginTop: spacing["3xl"], marginBottom: spacing["2xl"] }}>
        <Text variant="display">Welcome back</Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          Sign in to continue your journey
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

        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Input
              label="Password"
              placeholder="••••••••"
              secureToggle
              autoCapitalize="none"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Pressable onPress={() => router.push("/(auth)/forgot-password")} style={{ alignSelf: "flex-end" }}>
          <Text variant="bodyMedium" color="accent">
            Forgot password?
          </Text>
        </Pressable>

        <Button label="Log In" onPress={handleSubmit(onSubmit)} loading={isLoading} style={{ marginTop: spacing.sm }} />
      </View>

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing["2xl"], gap: spacing.xs }}>
        <Text variant="body" color="secondary">
          Don't have an account?
        </Text>
        <Pressable onPress={() => router.push("/(auth)/signup")}>
          <Text variant="bodySemibold" color="accent">
            Sign Up
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
