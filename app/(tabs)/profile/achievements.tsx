import React from "react";
import { View, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Award } from "lucide-react-native";
import { Screen, Text, EmptyState, Skeleton } from "@/components/ui";
import { AchievementCard } from "@/components/gamification/AchievementCard";
import { useThemeStore } from "@/stores/themeStore";
import { spacing } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useAllAchievements, useUserAchievements } from "@/hooks/useGamification";
import { UserAchievement } from "@/types/database.types";

export default function AchievementsScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);

  const { data: allAchievements, isLoading } = useAllAchievements();
  const { data: userAchievements } = useUserAchievements(user?.id);

  const unlockedIds = new Set((userAchievements ?? []).map((ua: UserAchievement) => ua.achievement_id));
  const unlockedCount = unlockedIds.size;
  const totalCount = allAchievements?.length ?? 0;

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xs }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2">Achievements</Text>
      </View>
      <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg, marginLeft: 40 }}>
        {unlockedCount} of {totalCount} unlocked
      </Text>

      <FlatList
        data={allAchievements}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ gap: spacing.md }}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing["4xl"] }}
        renderItem={({ item }) => <AchievementCard achievement={item} unlocked={unlockedIds.has(item.id)} />}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <Skeleton height={160} />
              <Skeleton height={160} />
            </View>
          ) : (
            <EmptyState icon={Award} title="No achievements available" />
          )
        }
      />
    </Screen>
  );
}
