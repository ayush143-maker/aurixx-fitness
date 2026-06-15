import "react-native-gesture-handler";
import "../global.css";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Stack, useRouter, useSegments, SplashScreen } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import ToastMessage from "react-native-toast-message";
import {
  useFonts,
  Sora_600SemiBold,
  Sora_700Bold
} from "@expo-google-fonts/sora";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold
} from "@expo-google-fonts/inter";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { useUserStore } from "@/stores/userStore";
import { isOnboardingComplete } from "@/api/auth";
import { useToastConfig } from "@/components/ui/Toast";

SplashScreen.preventAutoHideAsync();

function RootNavigation() {
  const router = useRouter();
  const segments = useSegments();
  const session = useAuthStore((s) => s.session);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const initialize = useAuthStore((s) => s.initialize);
  const fetchProfile = useUserStore((s) => s.fetchProfile);
  const clearProfile = useUserStore((s) => s.clearProfile);
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    if (!session) {
      clearProfile();
      setOnboardingChecked(false);
      const inAuthGroup = segments[0] === "(auth)";
      if (!inAuthGroup) {
        router.replace("/(auth)/welcome");
      }
      return;
    }

    (async () => {
      await fetchProfile(session.user.id);
      const complete = await isOnboardingComplete(session.user.id);
      setNeedsOnboarding(!complete);
      setOnboardingChecked(true);
    })();
  }, [session, isInitialized]);

  useEffect(() => {
    if (!isInitialized || !session || !onboardingChecked) return;

    const inOnboardingGroup = segments[0] === "(onboarding)";
    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (needsOnboarding && !inOnboardingGroup) {
      router.replace("/(onboarding)/profile-setup");
    } else if (!needsOnboarding && (inOnboardingGroup || inAuthGroup)) {
      router.replace("/(tabs)/dashboard");
    } else if (!needsOnboarding && !inTabsGroup && !inOnboardingGroup) {
      router.replace("/(tabs)/dashboard");
    }
  }, [isInitialized, session, onboardingChecked, needsOnboarding, segments]);

  if (!isInitialized) {
    return <View style={{ flex: 1 }} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const loadTheme = useThemeStore((s) => s.loadTheme);
  const isThemeLoaded = useThemeStore((s) => s.isLoaded);
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const toastConfig = useToastConfig();

  const [fontsLoaded] = useFonts({
    Sora_600SemiBold,
    Sora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold
  });

  useEffect(() => {
    loadTheme();
  }, []);

  useEffect(() => {
    if (fontsLoaded && isThemeLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isThemeLoaded]);

  if (!fontsLoaded || !isThemeLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={resolvedMode === "dark" ? "light" : "dark"} />
        <RootNavigation />
        <ToastMessage config={toastConfig} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
