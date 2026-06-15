export const typography = {
  display: {
    fontFamily: "Sora_700Bold",
    fontSize: 32,
    lineHeight: 40
  },
  h1: {
    fontFamily: "Sora_700Bold",
    fontSize: 28,
    lineHeight: 36
  },
  h2: {
    fontFamily: "Sora_600SemiBold",
    fontSize: 22,
    lineHeight: 30
  },
  h3: {
    fontFamily: "Sora_600SemiBold",
    fontSize: 18,
    lineHeight: 26
  },
  bodyLarge: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 24
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22
  },
  bodyMedium: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    lineHeight: 22
  },
  bodySemibold: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    lineHeight: 22
  },
  caption: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18
  },
  captionSemibold: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    lineHeight: 18
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    lineHeight: 18
  }
} as const;

export type TypographyVariant = keyof typeof typography;
