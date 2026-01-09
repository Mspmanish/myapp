import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import AppButton from "./AppButton";

const priorities = ["All", "High", "Medium", "Low"];
const statuses = ["All", "completed", "incomplete"];
const sorts = [
  { key: "due_upcoming", label: "Due Date (Upcoming first)" },
  { key: "due_overdue", label: "Due Date (Overdue first)" },
  { key: "priority_hl", label: "Priority (High → Low)" },
  { key: "title_az", label: "Title (A-Z)" },
  { key: "title_za", label: "Title (Z-A)" }
];

export default function FilterModal({ visible, onClose, filter, setFilter }) {
  const set = (patch) => setFilter({ ...filter, ...patch });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Filter & Sort</Text>

          <Text style={styles.label}>Priority</Text>
          <View style={styles.rowWrap}>
            {priorities.map((p) => (
              <Pressable
                key={p}
                onPress={() => set({ priority: p })}
                style={[styles.pill, filter.priority === p && styles.pillOn]}
              >
                <Text style={[styles.pillText, filter.priority === p && styles.pillTextOn]}>{p}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Status</Text>
          <View style={styles.rowWrap}>
            {statuses.map((s) => (
              <Pressable
                key={s}
                onPress={() => set({ status: s })}
                style={[styles.pill, filter.status === s && styles.pillOn]}
              >
                <Text style={[styles.pillText, filter.status === s && styles.pillTextOn]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Sort By</Text>
          <View style={{ marginTop: 8 }}>
            {sorts.map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => set({ sort: opt.key })}
                style={[styles.sortItem, filter.sort === opt.key && styles.sortItemOn]}
              >
                <Text style={[styles.sortText, filter.sort === opt.key && styles.sortTextOn]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
            <AppButton
              title="Reset"
              style={{ flex: 1, backgroundColor: "#444" }}
              onPress={() => setFilter({ priority: "All", status: "All", sort: "due_upcoming" })}
            />
            <AppButton title="Apply" style={{ flex: 1 }} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 18 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  title: { fontSize: 18, fontWeight: "900", color: "#111", marginBottom: 10 },
  label: { marginTop: 12, fontWeight: "800", color: "#222" },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "#e4e6eb" },
  pillOn: { backgroundColor: "#111", borderColor: "#111" },
  pillText: { color: "#333", fontWeight: "700" },
  pillTextOn: { color: "#fff" },
  sortItem: { padding: 10, borderRadius: 12, borderWidth: 1, borderColor: "#e4e6eb", marginBottom: 8 },
  sortItemOn: { borderColor: "#111", backgroundColor: "#f1f1f1" },
  sortText: { color: "#333", fontWeight: "700" },
  sortTextOn: { color: "#111" }
});
