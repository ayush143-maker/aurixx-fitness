import React, { forwardRef, useState } from "react";
import { TextInput, TextInputProps, View, Pressable } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";
import { Text } from "./Text";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  secureToggle?: boolean;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, secureToggle, secureTextEntry, rightElement, style, ...props }, ref) => {
    const colors = useThemeStore((s) => s.colors);
    const [showSecure, setShowSecure] = useState(false);
    const [focused, setFocused] = useState(false);

    const isSecure = secureToggle ? !showSecure : secureTextEntry;

    return (
      <View style={{ width: "100%" }}>
        {label ? (
          <Text variant="label" color="secondary" style={{ marginBottom: spacing.xs }}>
            {label}
          </Text>
        ) : null}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            borderWidth: 1.5,
            borderColor: error ? colors.danger : focused ? colors.primary : colors.border,
            paddingHorizontal: spacing.lg,
            height: 52
          }}
        >
          <TextInput
            ref={ref}
            style={[
              {
                flex: 1,
                fontSize: 15,
                fontFamily: "Inter_400Regular",
                color: colors.textPrimary,
                height: "100%"
              },
              style
            ]}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={isSecure}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />
          {secureToggle ? (
            <Pressable onPress={() => setShowSecure((v) => !v)} hitSlop={8}>
              {showSecure ? (
                <EyeOff size={20} color={colors.textMuted} />
              ) : (
                <Eye size={20} color={colors.textMuted} />
              )}
            </Pressable>
          ) : (
            rightElement
          )}
        </View>
        {error ? (
          <Text variant="caption" color="danger" style={{ marginTop: spacing.xs }}>
            {error}
          </Text>
        ) : null}
      </View>
    );
  }
);

Input.displayName = "Input";
