import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator, View } from "react-native";

const VARIANTS = {
  primary: { bg: "#3b82f6", text: "#ffffff", border: "#3b82f6" },
  secondary: { bg: "#eaf2ff", text: "#1d4ed8", border: "#bfdbfe" },
  danger: { bg: "#fde8e8", text: "#b3261e", border: "#f6b8b8" },
  ghost: { bg: "transparent", text: "#1d4ed8", border: "#bfdbfe" }
};

export default function AppButton({
  title,
  onPress,
  loading,
  disabled,
  style,
  titleStyle,
  variant = "primary"
}) {
  const v = VARIANTS[variant] || VARIANTS.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={isDisabled ? null : onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: v.bg, borderColor: v.border },
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style // ✅ caller style override works now
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={v.text} />
        ) : (
          <Text style={[styles.title, { color: v.text }, titleStyle]} numberOfLines={1}>
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  title: { fontWeight: "900", fontSize: 15 },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.6 }
});
