import { Stack } from "expo-router";

export default function WorkoutsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[planId]" />
      <Stack.Screen name="active-session" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
      <Stack.Screen name="exercise-library" />
      <Stack.Screen name="exercise/[id]" />
      <Stack.Screen name="history" />
    </Stack>
  );
}
