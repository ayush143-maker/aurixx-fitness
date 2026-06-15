import React from "react";
import { Modal as RNModal, Pressable, View, KeyboardAvoidingView, Platform } from "react-native";
import { useThemeStore } from "@/stores/themeStore";
import { radius, spacing } from "@/theme/spacing";
import { Text } from "./Text";
import { X } from "lucide-react-native";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function Modal({ visible, onClose, title, children }: ModalProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <RNModal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" }}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ width: "100%" }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius["2xl"],
              borderTopRightRadius: radius["2xl"],
              padding: spacing["2xl"],
              maxHeight: "85%"
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: spacing.lg
              }}
            >
              {title ? <Text variant="h3">{title}</Text> : <View />}
              <Pressable onPress={onClose} hitSlop={8}>
                <X size={22} color={colors.textSecondary} />
              </Pressable>
            </View>
            {children}
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </RNModal>
  );
}
