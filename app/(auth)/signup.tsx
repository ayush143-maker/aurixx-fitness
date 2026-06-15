import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Toast from "react-native-toast-message";
import { Screen, Text, Input, Button } from "@/components/ui";
import { signupSchema, SignupFormData } from "@/lib/validation";
import { useAuth } from "@/hooks/useAuth";
import { spacing } from "@/theme/spacing";

export default function SignupScreen() {
  const router = useRouter();
  const { signUp, isLoading } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { username: "", email: "", password: "", confirmPassword: "" }
  });

  const onSubmit = async (data: SignupFormData) => {
    const { error } = await signUp(data.email, data.password, data.username);
    if (error) {
      Toast.show({ type: "error", text1: "Sign up failed", text2: error });
    } else {
      Toast.show({ type: "success", text1: "Account created", text2: "Let's set up your profile" });
    }
  };

  return (
    <Screen scroll>
      <View style={{ marginTop: spacing["3xl"], marginBottom: spacing["2xl"] }}>
        <Text variant="display">Create account</Text>
        <Text variant="bodyLarge" color="secondary" style={{ marginTop: spacing.sm }}>
          Start your fitness journey today
        </Text>
      </View>

      <View style={{ gap: spacing.lg }}>
        <Controller
          control={control}
          name="username"
          render={({ field }) => (
            <Input
              label="Username"
              placeholder="your_username"
              autoCapitalize="none"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.username?.message}
            />
          )}
        />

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

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field }) => (
            <Input
              label="Confirm Password"
              placeholder="••••••••"
              secureToggle
              autoCapitalize="none"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <Button label="Create Account" onPress={handleSubmit(onSubmit)} loading={isLoading} style={{ marginTop: spacing.sm }} />
      </View>

      <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing["2xl"], gap: spacing.xs }}>
        <Text variant="body" color="secondary">
          Already have an account?
        </Text>
        <Pressable onPress={() => router.push("/(auth)/login")}>
          <Text variant="bodySemibold" color="accent">
            Log In
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
