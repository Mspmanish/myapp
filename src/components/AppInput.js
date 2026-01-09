import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

export default function AppInput({
  label,
  error,
  touched,
  secureTextEntry,
  rightIcon,
  onRightPress,
  ...props
}) {
  const [secure, setSecure] = useState(!!secureTextEntry);
  const showEye = secureTextEntry;

  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={[styles.inputWrap, error && touched ? styles.inputError : null]}>
        <TextInput
          style={styles.input}
          placeholderTextColor="#9aa0a6"
          secureTextEntry={showEye ? secure : false}
          {...props}
        />

        {showEye ? (
          <Pressable onPress={() => setSecure((p) => !p)} style={styles.iconBtn}>
            <Icon name={secure ? "eye-off-outline" : "eye-outline"} size={20} color="#444" />
          </Pressable>
        ) : rightIcon ? (
          <Pressable onPress={onRightPress} style={styles.iconBtn}>
            <Icon name={rightIcon} size={20} color="#444" />
          </Pressable>
        ) : null}
      </View>

      {error && touched ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, marginBottom: 6, color: "#333", fontWeight: "600" },
  inputWrap: {
    borderWidth: 1,
    borderColor: "#e4e6eb",
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center"
  },
  input: { flex: 1, height: 46, color: "#111" },
  iconBtn: { padding: 6 },
  error: { marginTop: 6, color: "#d93025", fontSize: 12 },
  inputError: { borderColor: "#d93025" }
});
