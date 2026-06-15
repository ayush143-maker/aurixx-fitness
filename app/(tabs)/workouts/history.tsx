import React, { useState } from "react";
import { View, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, History as HistoryIcon, Award } from "lucide-react-native";
import { Screen, Text, Card, Badge, EmptyState, Skeleton } from "@/components/ui";
import { SessionHistoryItem } from "@/components/workouts/SessionHistoryItem";
import { useThemeStore } from "@/stores/themeStore";
import { spacing, radius } from "@/theme/spacing";
import { useAuthStore } from "@/stores/authStore";
import { useWorkoutHistory, usePersonalRecords, useSessionSets } from "@/hooks/useWorkouts";
import { formatCategoryLabel, formatNumber } from "@/utils/formatters";
import { formatDateLong } from "@/utils/dateHelpers";
import { WorkoutSet } from "@/types/database.types";

type Tab = "history" | "records";

export default function HistoryScreen() {
  const router = useRouter();
  const colors = useThemeStore((s) => s.colors);
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>("history");
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const { data: sessions, isLoading: loadingSessions } = useWorkoutHistory(user?.id);
  const { data: records, isLoading: loadingRecords } = usePersonalRecords(user?.id);
  const { data: expandedSets } = useSessionSets(expandedSessionId ?? undefined);

  return (
    <Screen edges={["top", "left", "right"]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg }}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </Pressable>
        <Text variant="h2">History</Text>
      </View>

      <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg }}>
        <TabButton label="Workouts" active={tab === "history"} onPress={() => setTab("history")} colors={colors} />
        <TabButton label="Personal Records" active={tab === "records"} onPress={() => setTab("records")} colors={colors} />
      </View>

      {tab === "history" ? (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
          renderItem={({ item }) => (
            <View>
              <SessionHistoryItem
                session={item}
                onPress={() => setExpandedSessionId(expandedSessionId === item.id ? null : item.id)}
              />
              {expandedSessionId === item.id ? (
                <Card style={{ marginTop: -spacing.sm, marginBottom: spacing.sm, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
                  {expandedSets?.length ? (
                    expandedSets.map((set: WorkoutSet) => (
                      <View key={set.id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.xs }}>
                        <Text variant="body" color="secondary">
                          {set.exercise?.name} — Set {set.set_number}
                        </Text>
                        <Text variant="bodySemibold">
                          {set.weight}kg × {set.reps}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text variant="body" color="muted">
                      No sets logged
                    </Text>
                  )}
                </Card>
              ) : null}
            </View>
          )}
          ListEmptyComponent={
            loadingSessions ? (
              <View style={{ gap: spacing.sm }}>
                <Skeleton height={80} />
                <Skeleton height={80} />
              </View>
            ) : (
              <EmptyState icon={HistoryIcon} title="No workouts yet" description="Complete your first workout to see it here" />
            )
          }
        />
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: spacing["4xl"] }}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: spacing.sm }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View>
                  <Text variant="bodySemibold">{item.exercise?.name ?? "Exercise"}</Text>
                  <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                    {formatDateLong(item.achieved_at.split("T")[0])}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text variant="h3" color="accent">
                    {formatNumber(item.value, item.record_type === "max_volume" ? 0 : 1)}
                    {item.record_type === "max_reps" ? "" : "kg"}
                  </Text>
                  <Badge label={formatCategoryLabel(item.record_type.replace("max_", ""))} size="sm" />
                </View>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            loadingRecords ? (
              <View style={{ gap: spacing.sm }}>
                <Skeleton height={70} />
                <Skeleton height={70} />
              </View>
            ) : (
              <EmptyState icon={Award} title="No records yet" description="Complete workouts to start setting personal records" />
            )
          }
        />
      )}
    </Screen>
  );
}

function TabButton({
  label,
  active,
  onPress,
  colors
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useThemeStore.getState>["colors"];
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        alignItems: "center",
        backgroundColor: active ? colors.primary : colors.surfaceAlt
      }}
    >
      <Text variant="bodySemibold" style={{ color: active ? "#FFFFFF" : colors.textPrimary }}>
        {label}
      </Text>
    </Pressable>
  );
}
