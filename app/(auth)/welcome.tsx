import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Text, Button } from "@/components/ui";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { Dumbbell, Flame, TrendingUp } from "lucide-react-native";

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={[colors.primary, colors.background]}
        style={{ flex: 1, justifyContent: "space-between", padding: spacing["2xl"] }}
      >
        <View style={{ marginTop: spacing["5xl"], alignItems: "center" }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 24,
              backgroundColor: "rgba(255,255,255,0.15)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: spacing.xl
            }}
          >
            <Dumbbell size={44} color="#FFFFFF" />
          </View>
          <Text variant="display" style={{ color: "#FFFFFF", textAlign: "center" }}>
            Aurix Fitness
          </Text>
          <Text variant="bodyLarge" style={{ color: "rgba(255,255,255,0.85)", textAlign: "center", marginTop: spacing.sm }}>
            Train smarter. Track everything. Level up your life.
          </Text>

          <View style={{ marginTop: spacing["3xl"], width: "100%", gap: spacing.lg }}>
            <FeatureRow icon={<Dumbbell size={20} color="#FFFFFF" />} text="Build custom workout plans & track every set" />
            <FeatureRow icon={<TrendingUp size={20} color="#FFFFFF" />} text="Visualize your progress with detailed charts" />
            <FeatureRow icon={<Flame size={20} color="#FFFFFF" />} text="Earn XP, unlock achievements, build streaks" />
          </View>
        </View>

        <View style={{ gap: spacing.md, marginBottom: spacing.lg }}>
          <Button label="Create Account" variant="secondary" onPress={() => router.push("/(auth)/signup")} />
          <Button
            label="I already have an account"
            variant="outline"
            style={{ borderColor: "rgba(255,255,255,0.4)" }}
            onPress={() => router.push("/(auth)/login")}
          />
        </View>
      </LinearGradient>
    </View>
  );
}

function FeatureRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: "rgba(255,255,255,0.15)",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {icon}
      </View>
      <Text variant="bodyMedium" style={{ color: "#FFFFFF", flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}
