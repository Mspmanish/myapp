import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

const COLORS = {
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  danger: "#b3261e",
  dangerSoft: "#fde8e8",
  success: "#16a34a",
  successSoft: "#eaf7ef",
  graySoft: "#f3f4f6"
};

const toDate = (iso) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
};

const isOver = (dueIso, status) => {
  if (!dueIso || status === "completed") return false;
  const d = toDate(dueIso);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return d < today;
};

const priorityChip = (priority) => {
  if (priority === "High") return { bg: "#fff1f2", text: "#be123c", border: "#fecdd3" };
  if (priority === "Medium") return { bg: "#fffbeb", text: "#b45309", border: "#fde68a" };
  return { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" };
};

export default function TaskCard({ task, onPress, onToggle, onEdit, onDelete }) {
  const completed = task.status === "completed";

  const overdue = useMemo(() => isOver(task.dueDate, task.status), [task.dueDate, task.status]);
  const p = priorityChip(task.priority);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        completed && styles.cardDone,
        pressed ? { opacity: 0.96 } : null
      ]}
    >
      {/* Left */}
      <View style={{ flex: 1, paddingRight: 10 }}>
        <View style={styles.topRow}>
          <Text style={[styles.title, completed && styles.titleDone]} numberOfLines={1}>
            {task.title}
          </Text>

          <View style={styles.badgesRow}>
            {overdue ? (
              <View style={[styles.badge, { backgroundColor: COLORS.dangerSoft, borderColor: "#f6b8b8" }]}>
                <Text style={[styles.badgeText, { color: COLORS.danger }]}>Overdue</Text>
              </View>
            ) : null}

            <View style={[styles.badge, { backgroundColor: p.bg, borderColor: p.border }]}>
              <Text style={[styles.badgeText, { color: p.text }]}>{task.priority}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.meta}>
          Due:{" "}
          <Text style={[styles.metaStrong, overdue && !completed ? { color: COLORS.danger } : null]}>
            {task.dueDate || "-"}
          </Text>
        </Text>

        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusPill,
              completed
                ? { backgroundColor: COLORS.successSoft, borderColor: "#bbf7d0" }
                : { backgroundColor: COLORS.graySoft, borderColor: COLORS.border }
            ]}
          >
            <Text style={[styles.statusText, { color: completed ? COLORS.success : COLORS.sub }]}>
              {completed ? "Completed" : "Incomplete"}
            </Text>
          </View>
        </View>
      </View>

      {/* Right actions */}
      <View style={styles.actions}>
        <Pressable
          onPress={onToggle}
          style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.85 } : null]}
        >
          <Icon
            name={completed ? "checkmark-circle" : "checkmark-circle-outline"}
            size={22}
            color={COLORS.success}
          />
        </Pressable>

        <Pressable
          onPress={onEdit}
          style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.85 } : null]}
        >
          <Icon name="create-outline" size={22} color={COLORS.primary} />
        </Pressable>

        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.85 } : null]}
        >
          <Icon name="trash-outline" size={22} color={COLORS.danger} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },
  cardDone: { backgroundColor: "#f8fafc" },

  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  title: { fontSize: 16, fontWeight: "900", color: COLORS.text },
  titleDone: { textDecorationLine: "line-through", color: COLORS.sub },

  badgesRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  badgeText: { fontWeight: "900", fontSize: 12 },

  meta: { color: COLORS.sub, marginTop: 8, fontSize: 13, fontWeight: "700" },
  metaStrong: { fontWeight: "900", color: COLORS.text },

  statusRow: { marginTop: 10 },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  statusText: { fontWeight: "900", fontSize: 12 },

  actions: { marginLeft: 10, justifyContent: "space-between" },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#dbeafe"
  }
});
