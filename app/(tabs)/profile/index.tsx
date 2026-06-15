import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import {
  Edit3,
  Trophy,
  Target,
  Settings,
  Dumbbell,
  Flame,
  Award,
  ChevronRight,
  LogOut
} from "lucide-react-native";
import { Screen, Text, Card, Skeleton } from "@/components/ui";
import { XPBar } from "@/components/gamification/XPBar";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useAuth } from "@/hooks/useAuth";
import { useWorkoutHistory, usePersonalRecords } from "@/hooks/useWorkouts";
import { useUserAchievements } from "@/hooks/useGamification";

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const profile = useUserStore((s) => s.profile);
  const { signOut } = useAuth();

  const { data: history } = useWorkoutHistory(user?.id);
  const { data: records } = usePersonalRecords(user?.id);
  const { data: userAchievements } = useUserAchievements(user?.id);

  const totalWorkouts = history?.length ?? 0;
  const totalRecords = records?.length ?? 0;
  const totalAchievements = userAchievements?.length ?? 0;

  return (
    <Screen scroll>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.xl }}>
        <Text variant="display">Profile</Text>
        <Pressable onPress={() => router.push("/(tabs)/profile/settings")} hitSlop={8}>
          <Settings size={24} color={colors.textPrimary} />
        </Pressable>
      </View>

      {/* Profile Header */}
      <Card style={{ marginBottom: spacing.lg, alignItems: "center" }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: `${colors.primary}1A`,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: spacing.md
          }}
        >
          <Text variant="display" color="accent">
            {(profile?.full_name || profile?.username || "U").charAt(0).toUpperCase()}
          </Text>
        </View>
        {profile ? (
          <>
            <Text variant="h2">{profile.full_name || profile.username}</Text>
            <Text variant="body" color="secondary">
              @{profile.username}
            </Text>
          </>
        ) : (
          <Skeleton height={24} width={120} />
        )}

        <Pressable
          onPress={() => router.push("/(tabs)/profile/edit")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            marginTop: spacing.md,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.lg,
            borderRadius: radius.full,
            backgroundColor: colors.surfaceAlt
          }}
        >
          <Edit3 size={14} color={colors.textSecondary} />
          <Text variant="bodySemibold" color="secondary">
            Edit Profile
          </Text>
        </Pressable>
      </Card>

      {/* XP / Level */}
      <Card style={{ marginBottom: spacing.lg }}>
        {profile ? <XPBar xp={profile.xp} level={profile.level} /> : <Skeleton height={32} />}
      </Card>

      {/* Stats */}
      <View style={{ flexDirection: "row", gap: spacing.md, marginBottom: spacing.lg }}>
        <StatBlock icon={Dumbbell} color={colors.primary} label="Workouts" value={totalWorkouts} />
        <StatBlock icon={Flame} color={colors.warning} label="Best Streak" value={profile?.longest_streak ?? 0} />
        <StatBlock icon={Trophy} color={colors.accent} label="Records" value={totalRecords} />
      </View>

      {/* Navigation Links */}
      <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
        <ProfileLink
          icon={Award}
          label="Achievements"
          sublabel={`${totalAchievements} unlocked`}
          onPress={() => router.push("/(tabs)/profile/achievements")}
          colors={colors}
        />
        <ProfileLink icon={Target} label="Goals" onPress={() => router.push("/(tabs)/profile/goals")} colors={colors} />
        <ProfileLink icon={Settings} label="Settings" onPress={() => router.push("/(tabs)/profile/settings")} colors={colors} />
      </View>

      <Pressable
        onPress={signOut}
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
    </Screen>
  );
}

function StatBlock({
  icon: Icon,
  color,
  label,
  value
}: {
  icon: any;
  color: string;
  label: string;
  value: number;
}) {
  const colors = useThemeStore((s) => s.colors);
  return (
    <Card style={{ flex: 1, alignItems: "center" }} padding="md">
      <Icon size={20} color={color} />
      <Text variant="h2" style={{ marginTop: spacing.xs }}>
        {value}
      </Text>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
    </Card>
  );
}

function ProfileLink({
  icon: Icon,
  label,
  sublabel,
  onPress,
  colors
}: {
  icon: any;
  label: string;
  sublabel?: string;
  onPress: () => void;
  colors: ReturnType<typeof useThemeStore.getState>["colors"];
}) {
  return (
    <Pressable onPress={onPress}>
      <Card padding="md">
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              backgroundColor: `${colors.primary}1A`,
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Icon size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{label}</Text>
            {sublabel ? (
              <Text variant="caption" color="secondary">
                {sublabel}
              </Text>
            ) : null}
          </View>
          <ChevronRight size={20} color={colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}
