/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          light: "#F7F8FA",
          dark: "#0B0E14"
        },
        surface: {
          light: "#FFFFFF",
          dark: "#161B26"
        },
        surfaceAlt: {
          light: "#EEF1F5",
          dark: "#1F2632"
        },
        border: {
          light: "#E2E5EA",
          dark: "#2A3242"
        },
        primary: {
          DEFAULT: "#6E5BFF",
          light: "#8B7CFF",
          dark: "#5444E0"
        },
        accent: {
          DEFAULT: "#00E0B8",
          light: "#3CF0CC",
          dark: "#00B894"
        },
        warning: "#FFB547",
        danger: "#FF5C72",
        success: "#37D67A",
        text: {
          primary: {
            light: "#15181F",
            dark: "#F4F6FA"
          },
          secondary: {
            light: "#6B7280",
            dark: "#9AA3B2"
          },
          muted: {
            light: "#9CA3AF",
            dark: "#5C6679"
          }
        }
      },
      fontFamily: {
        display: ["Sora_700Bold"],
        heading: ["Sora_600SemiBold"],
        body: ["Inter_400Regular"],
        "body-medium": ["Inter_500Medium"],
        "body-semibold": ["Inter_600SemiBold"]
      }
    }
  },
  plugins: []
};
