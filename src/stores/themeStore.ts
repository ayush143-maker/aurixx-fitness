import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance } from "react-native";
import { ThemeColors, getColors } from "@/theme/colors";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeState {
  mode: ThemeMode;
  resolvedMode: "light" | "dark";
  colors: ThemeColors;
  isLoaded: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
  loadTheme: () => Promise<void>;
}

const STORAGE_KEY = "aurix:theme-mode";

function resolve(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return Appearance.getColorScheme() === "dark" ? "dark" : "light";
  }
  return mode;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "system",
  resolvedMode: resolve("system"),
  colors: getColors(resolve("system")),
  isLoaded: false,
  setMode: async (mode) => {
    const resolved = resolve(mode);
    set({ mode, resolvedMode: resolved, colors: getColors(resolved) });
    await AsyncStorage.setItem(STORAGE_KEY, mode);
  },
  loadTheme: async () => {
    try {
      const stored = (await AsyncStorage.getItem(STORAGE_KEY)) as ThemeMode | null;
      const mode = stored ?? "system";
      const resolved = resolve(mode);
      set({ mode, resolvedMode: resolved, colors: getColors(resolved), isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  }
}));

Appearance.addChangeListener(() => {
  const { mode } = useThemeStore.getState();
  if (mode === "system") {
    const resolved = resolve("system");
    useThemeStore.setState({ resolvedMode: resolved, colors: getColors(resolved) });
  }
});
