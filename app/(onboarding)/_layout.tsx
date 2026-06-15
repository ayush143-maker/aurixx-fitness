import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="profile-setup" />
      <Stack.Screen name="activity-level" />
      <Stack.Screen name="goal-setup" />
    </Stack>
  );
}
