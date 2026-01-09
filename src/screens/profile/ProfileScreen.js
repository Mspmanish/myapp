import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";

import { logout } from "../../store/slices/authSlice";
import EditProfileModal from "./EditProfileModal";
import ConfirmModal from "../../components/ConfirmModal";

const COLORS = {
  bg: "#f6f7fb",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  success: "#16a34a",
  successSoft: "#eaf7ef",
  danger: "#b3261e",
  dangerSoft: "#fde8e8"
};

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const tasks = useSelector((s) => s.tasks.items);

  const [editVisible, setEditVisible] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [tasks]);

  const doLogout = async () => {
    await AsyncStorage.multiRemove(["userId", "token"]);
    dispatch(logout());
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTopRow}>
            <View style={styles.avatarWrap}>
              <Image
                source={
                  user?.profileImage
                    ? { uri: user.profileImage }
                    : require("../../assets/images/default-avatar.png")
                }
                style={styles.avatar}
              />
            </View>

            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>
                {user?.name || "User"}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {user?.email}
              </Text>
            </View>

            <Pressable onPress={() => setEditVisible(true)} style={styles.editBtn}>
              <Icon name="create-outline" size={20} color={COLORS.primary} />
            </Pressable>
          </View>

          <View style={styles.headerHintRow}>
            <View style={styles.hintIcon}>
              <Icon name="sparkles-outline" size={16} color={COLORS.primary} />
            </View>
            <Text style={styles.hintText}>Tap edit to update profile details</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: COLORS.primarySoft, borderColor: "#dbeafe" }
              ]}
            >
              <Icon name="list-outline" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: COLORS.successSoft, borderColor: "#bbf7d0" }
              ]}
            >
              <Icon name="checkmark-done-outline" size={18} color={COLORS.success} />
            </View>
            <Text style={styles.statNum}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#f3f4f6", borderColor: COLORS.border }]}>
              <Icon name="time-outline" size={18} color={COLORS.sub} />
            </View>
            <Text style={styles.statNum}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* Logout (opens modal) */}
        <Pressable onPress={() => setLogoutVisible(true)} style={styles.logoutBtn}>
          <View style={styles.logoutIcon}>
            <Icon name="log-out-outline" size={18} color={COLORS.danger} />
          </View>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>

        {/* Modals */}
        <EditProfileModal visible={editVisible} onClose={() => setEditVisible(false)} />

        <ConfirmModal
          visible={logoutVisible}
          title="Logout"
          message="Are you sure you want to logout?"
          onCancel={() => setLogoutVisible(false)}
          onConfirm={async () => {
            setLogoutVisible(false);
            await doLogout();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: COLORS.bg },

  headerCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },
  headerTopRow: { flexDirection: "row", alignItems: "center" },

  avatarWrap: {
    width: 60,
    height: 60,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center"
  },
  avatar: { width: 56, height: 56, borderRadius: 20, backgroundColor: "#ddd" },

  name: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  email: { color: COLORS.sub, marginTop: 4, fontWeight: "700" },

  editBtn: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center"
  },

  headerHintRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16
  },
  hintIcon: {
    width: 28,
    height: 28,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center"
  },
  hintText: { color: COLORS.sub, fontWeight: "800", flex: 1 },

  statsRow: { flexDirection: "row", gap: 12, marginTop: 14 },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  statNum: { marginTop: 8, fontSize: 20, fontWeight: "900", color: COLORS.text },
  statLabel: { marginTop: 4, color: COLORS.sub, fontWeight: "700" },

  logoutBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: "#f6b8b8",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10
  },
  logoutIcon: {
    width: 34,
    height: 34,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#f6b8b8",
    alignItems: "center",
    justifyContent: "center"
  },
  logoutText: { color: COLORS.danger, fontWeight: "900", fontSize: 15 }
});
