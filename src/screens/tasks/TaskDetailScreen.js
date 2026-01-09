import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";

import * as tasksApi from "../../services/tasksApi";
import { loadTasks } from "../../store/slices/tasksSlice";
import ConfirmModal from "../../components/ConfirmModal";
import AppButton from "../../components/AppButton";
import { isOverdue } from "../../utils/date";

const COLORS = {
  bg: "#f6f7fb",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  danger: "#b3261e",
  dangerSoft: "#fde8e8",
  success: "#16a34a",
  successSoft: "#eaf7ef"
};

const getPriorityStyle = (priority) => {
  if (priority === "High") return { bg: "#fff1f2", text: "#be123c", border: "#fecdd3" };
  if (priority === "Medium") return { bg: "#fffbeb", text: "#b45309", border: "#fde68a" };
  return { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" };
};

export default function TaskDetailScreen({ route, navigation }) {
  const { taskId } = route.params;
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const fetchTask = async () => {
    setLoading(true);
    try {
      const data = await tasksApi.fetchTaskById(taskId);
      setTask(data);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTask();
    }, [taskId])
  );

  const canEditDelete = task?.userId === user?.id;

  const toggleStatus = async () => {
    if (!task) return;
    const next = task.status === "completed" ? "incomplete" : "completed";
    await tasksApi.updateTask(task.id, { status: next });
    await fetchTask();
    dispatch(loadTasks(user.id));
  };

  const deleteTask = async () => {
    if (!task) return;
    await tasksApi.deleteTask(task.id);
    dispatch(loadTasks(user.id));
    navigation.goBack();
  };

  if (!task) {
    return (
      <View style={styles.page}>
        <View style={styles.container}>
          <Text style={{ color: COLORS.sub, fontWeight: "700" }}>
            {loading ? "Loading..." : "Task not found"}
          </Text>
        </View>
      </View>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);
  const priorityUI = getPriorityStyle(task.priority);
  const completed = task.status === "completed";

  return (
    <View style={styles.page}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={[styles.title, completed && styles.doneTitle]} numberOfLines={2}>
                  {task.title}
                </Text>

                <View style={styles.chipsRow}>
                  <View
                    style={[
                      styles.chip,
                      { backgroundColor: priorityUI.bg, borderColor: priorityUI.border }
                    ]}
                  >
                    <Text style={[styles.chipText, { color: priorityUI.text }]}>
                      {task.priority}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.chip,
                      completed
                        ? { backgroundColor: COLORS.successSoft, borderColor: "#bbf7d0" }
                        : { backgroundColor: "#f3f4f6", borderColor: COLORS.border }
                    ]}
                  >
                    <Text style={[styles.chipText, { color: completed ? COLORS.success : COLORS.sub }]}>
                      {completed ? "Completed" : "Incomplete"}
                    </Text>
                  </View>

                  {overdue ? (
                    <View style={[styles.chip, { backgroundColor: COLORS.dangerSoft, borderColor: "#f6b8b8" }]}>
                      <Text style={[styles.chipText, { color: COLORS.danger }]}>Overdue</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <Pressable onPress={toggleStatus} style={styles.iconBtn}>
                <Icon
                  name={completed ? "checkmark-circle" : "checkmark-circle-outline"}
                  size={22}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <View style={styles.metaIcon}>
                  <Icon name="calendar-outline" size={18} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.metaLabel}>Due Date</Text>
                  <Text style={[styles.metaValue, overdue && !completed && { color: COLORS.danger }]}>
                    {task.dueDate}
                  </Text>
                </View>
              </View>

              <View style={styles.metaItem}>
                <View style={styles.metaIcon}>
                  <Icon name="flag-outline" size={18} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.metaLabel}>Status</Text>
                  <Text style={styles.metaValue}>{task.status}</Text>
                </View>
              </View>
            </View>

            {task.description ? (
              <View style={{ marginTop: 14 }}>
                <Text style={styles.section}>Description</Text>
                <Text style={styles.text}>{task.description}</Text>
              </View>
            ) : null}

            {task.notes ? (
              <View style={{ marginTop: 14 }}>
                <Text style={styles.section}>Notes</Text>
                <Text style={styles.text}>{task.notes}</Text>
              </View>
            ) : null}
          </View>

          <View style={{ marginTop: 14 }}>
            <AppButton
              title={completed ? "Mark Incomplete" : "Mark Completed"}
              onPress={toggleStatus}
              variant="primary"
            />
          </View>

          {canEditDelete ? (
            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <AppButton
                title="Edit"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => navigation.navigate("EditTask", { taskId: task.id })}
              />
              <AppButton
                title="Delete"
                variant="danger"
                style={{ flex: 1 }}
                onPress={() => setConfirmVisible(true)}
              />
            </View>
          ) : null}
        </ScrollView>

        <ConfirmModal
          visible={confirmVisible}
          title="Delete Task"
          message="Are you sure you want to delete this task?"
          onCancel={() => setConfirmVisible(false)}
          onConfirm={() => {
            setConfirmVisible(false);
            deleteTask();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: 18, backgroundColor: COLORS.bg },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },

  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  title: { fontSize: 20, fontWeight: "900", color: COLORS.text },
  doneTitle: { textDecorationLine: "line-through", color: COLORS.sub },

  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#dbeafe"
  },

  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  chipText: { fontWeight: "900", fontSize: 12 },

  metaRow: { marginTop: 14, gap: 10 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  metaIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#dbeafe"
  },
  metaLabel: { fontSize: 12, color: COLORS.sub, fontWeight: "800" },
  metaValue: { fontSize: 14, color: COLORS.text, fontWeight: "900", marginTop: 2 },

  section: { fontSize: 14, fontWeight: "900", color: COLORS.text },
  text: { marginTop: 6, fontSize: 14, color: "#374151", lineHeight: 20 }
});
