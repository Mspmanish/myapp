import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

const COLORS = {
  overlay: "rgba(17,24,39,0.45)",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  danger: "#b3261e",
  dangerSoft: "#fde8e8"
};

export default function ConfirmModal({
  visible,
  title = "Confirm",
  message = "",
  onCancel,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger" // "danger" | "primary"
}) {
  const isDanger = variant === "danger";

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: isDanger ? COLORS.dangerSoft : COLORS.primarySoft }]}>
            <Icon
              name={isDanger ? "alert-circle-outline" : "help-circle-outline"}
              size={22}
              color={isDanger ? COLORS.danger : COLORS.primary}
            />
          </View>

          <Text style={styles.title}>{title}</Text>
          {!!message && <Text style={styles.msg}>{message}</Text>}

          <View style={styles.btnRow}>
            <Pressable onPress={onCancel} style={[styles.btn, styles.btnGhost]}>
              <Text style={[styles.btnText, { color: COLORS.sub }]}>{cancelText}</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              style={[
                styles.btn,
                {
                  backgroundColor: isDanger ? COLORS.danger : COLORS.primary,
                  borderColor: isDanger ? COLORS.danger : COLORS.primary
                }
              ]}
            >
              <Text style={[styles.btnText, { color: "#fff" }]}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: "center", padding: 18 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10
  },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  msg: { marginTop: 6, color: COLORS.sub, fontWeight: "700", lineHeight: 20 },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1
  },
  btnGhost: { backgroundColor: "#f3f4f6", borderColor: COLORS.border },
  btnText: { fontWeight: "900", fontSize: 14 }
});
