import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import AppButton from "./AppButton";

const COLORS = {
  overlay: "rgba(17,24,39,0.45)",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  success: "#16a34a",
  successSoft: "#eaf7ef",
  successBorder: "#bbf7d0",
  primary: "#3b82f6"
};

export default function SuccessModal({ visible, title, message, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      {/* backdrop press closes */}
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* stop propagation */}
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.iconWrap}>
            <View style={styles.iconCircle}>
              <Icon name="checkmark" size={28} color={COLORS.success} />
            </View>
          </View>

          <Text style={styles.title}>{title || "Success"}</Text>

          {!!message ? <Text style={styles.msg}>{message}</Text> : null}

          <AppButton
            title="OK"
            onPress={onClose}
            variant="primary"
            style={{ marginTop: 6, backgroundColor: COLORS.primary }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: 18
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  iconWrap: { alignItems: "center", marginTop: 4, marginBottom: 10 },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: COLORS.successSoft,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center"
  },
  msg: {
    fontSize: 14,
    marginTop: 8,
    marginBottom: 10,
    color: COLORS.sub,
    textAlign: "center",
    lineHeight: 20
  }
});
