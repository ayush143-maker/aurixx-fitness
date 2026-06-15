export const palette = {
  primary: "#6E5BFF",
  primaryLight: "#8B7CFF",
  primaryDark: "#5444E0",
  accent: "#00E0B8",
  accentLight: "#3CF0CC",
  accentDark: "#00B894",
  warning: "#FFB547",
  danger: "#FF5C72",
  success: "#37D67A"
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  accent: string;
  warning: string;
  danger: string;
  success: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: "#F7F8FA",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF1F5",
  border: "#E2E5EA",
  textPrimary: "#15181F",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  primary: palette.primary,
  primaryLight: palette.primaryLight,
  accent: palette.accent,
  warning: palette.warning,
  danger: palette.danger,
  success: palette.success,
  overlay: "rgba(15, 18, 25, 0.5)"
};

export const darkColors: ThemeColors = {
  background: "#0B0E14",
  surface: "#161B26",
  surfaceAlt: "#1F2632",
  border: "#2A3242",
  textPrimary: "#F4F6FA",
  textSecondary: "#9AA3B2",
  textMuted: "#5C6679",
  primary: palette.primaryLight,
  primaryLight: palette.primary,
  accent: palette.accent,
  warning: palette.warning,
  danger: palette.danger,
  success: palette.success,
  overlay: "rgba(0, 0, 0, 0.6)"
};

export function getColors(mode: "light" | "dark"): ThemeColors {
  return mode === "dark" ? darkColors : lightColors;
}
