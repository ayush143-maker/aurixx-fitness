import React, { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Sun, Moon, Smartphone, LogOut, Lock, Mail } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Screen, Text, Card, Button, Input, Modal } from "@/components/ui";
import { useThemeStore, ThemeMode } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useAuth } from "@/hooks/useAuth";

const passwordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });
type PasswordFormData = z.infer<typeof passwordSchema>;

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; icon: any }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Smartphone }
];

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const user = useAuthStore((s) => s.user);
  const { signOut, updatePassword } = useAuth();
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" }
  });

  const onChangePassword = async (data: PasswordFormData) => {
    const { error } = await updatePassword(data.password);
    if (error) {
      Toast.show({ type: "error", text1: "Failed to update password", text2: error });
    } else {
      Toast.show({ type: "success", text1: "Password updated" });
      reset();
      setPasswordModalVisible(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: signOut }
    ]);
  };

  return (
    <Screen scroll edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xl }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2">Settings</Text>
      </View>

      {/* Account */}
      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        ACCOUNT
      </Text>
      <Card style={{ marginBottom: spacing.xl }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm }}>
          <Mail size={18} color={colors.textMuted} />
          <Text variant="body" color="secondary">
            {user?.email}
          </Text>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: colors.border, marginTop: spacing.sm, paddingTop: spacing.sm }}>
          <Pressable
            onPress={() => setPasswordModalVisible(true)}
            style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm }}
          >
            <Lock size={18} color={colors.textMuted} />
            <Text variant="bodySemibold">Change Password</Text>
          </Pressable>
        </View>
      </Card>

      {/* Appearance */}
      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        APPEARANCE
      </Text>
      <Card style={{ marginBottom: spacing.xl }}>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {THEME_OPTIONS.map((opt) => {
            const selected = mode === opt.value;
            const Icon = opt.icon;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setMode(opt.value)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: spacing.lg,
                  borderRadius: radius.md,
                  backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                  gap: spacing.xs
                }}
              >
                <Icon size={20} color={selected ? "#FFFFFF" : colors.textPrimary} />
                <Text variant="bodySemibold" style={{ color: selected ? "#FFFFFF" : colors.textPrimary }}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* About */}
      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        ABOUT
      </Text>
      <Card style={{ marginBottom: spacing.xl }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.xs }}>
          <Text variant="body" color="secondary">
            Version
          </Text>
          <Text variant="body">1.0.0</Text>
        </View>
      </Card>

      <Pressable
        onPress={handleSignOut}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
          paddingVertical: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.danger
        }}
      >
        <LogOut size={18} color={colors.danger} />
        <Text variant="bodySemibold" color="danger">
          Log Out
        </Text>
      </Pressable>

      <Modal visible={passwordModalVisible} onClose={() => setPasswordModalVisible(false)} title="Change Password">
        <View style={{ gap: spacing.lg }}>
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <Input label="New Password" secureToggle value={field.value} onChangeText={field.onChange} error={errors.password?.message} />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <Input
                label="Confirm Password"
                secureToggle
                value={field.value}
                onChangeText={field.onChange}
                error={errors.confirmPassword?.message}
              />
            )}
          />
          <Button label="Update Password" onPress={handleSubmit(onChangePassword)} />
        </View>
      </Modal>
    </Screen>
  );
}
