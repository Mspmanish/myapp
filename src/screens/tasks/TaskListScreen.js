import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { SafeAreaView } from "react-native-safe-area-context";

import TaskCard from "../../components/TaskCard";
import FilterModal from "../../components/FilterModal";
import ConfirmModal from "../../components/ConfirmModal";
import AppButton from "../../components/AppButton";
import { loadTasks } from "../../store/slices/tasksSlice";
import * as tasksApi from "../../services/tasksApi";
import { sortTasks } from "../../utils/date";

const COLORS = {
  bg: "#f6f7fb",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6", // ✅ blue instead of black
  primarySoft: "#eaf2ff",
  danger: "#b3261e"
};

export default function TaskListScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const tasks = useSelector((s) => s.tasks.items);

  const [search, setSearch] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [filter, setFilter] = useState({ priority: "All", status: "All", sort: "due_upcoming" });

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    if (user?.id) dispatch(loadTasks(user.id));
  }, [user?.id, dispatch]);

  const filtered = useMemo(() => {
    let list = [...tasks];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((t) => (t.title || "").toLowerCase().includes(q));
    }

    if (filter.priority !== "All") list = list.filter((t) => t.priority === filter.priority);
    if (filter.status !== "All") list = list.filter((t) => t.status === filter.status);

    return sortTasks(list, filter.sort);
  }, [tasks, search, filter]);

  const toggleStatus = async (task) => {
    const next = task.status === "completed" ? "incomplete" : "completed";
    await tasksApi.updateTask(task.id, { status: next });
    dispatch(loadTasks(user.id));
  };

  const askDelete = (task) => {
    setSelectedTask(task);
    setConfirmVisible(true);
  };

  const doDelete = async () => {
    if (!selectedTask) return;
    await tasksApi.deleteTask(selectedTask.id);
    setConfirmVisible(false);
    setSelectedTask(null);
    dispatch(loadTasks(user.id));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.h1}>Tasks</Text>
            <Text style={styles.subText}>
              {filtered.length} {filtered.length === 1 ? "task" : "tasks"} shown
            </Text>
          </View>

          {/* ✅ better add button (not black) */}
          <Pressable
            onPress={() => navigation.navigate("CreateTask")}
            style={styles.addBtn}
          >
            <Icon name="add" size={18} color={COLORS.primary} />
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <View style={styles.searchLeft}>
            <View style={styles.searchIconCircle}>
              <Icon name="search-outline" size={18} color={COLORS.primary} />
            </View>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search tasks..."
              placeholderTextColor={COLORS.sub}
              style={styles.searchInput}
            />
          </View>

          <Pressable onPress={() => setFilterVisible(true)} style={styles.filterBtn}>
            <Icon name="filter-outline" size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate("TaskDetail", { taskId: item.id })}
              onToggle={() => toggleStatus(item)}
              onEdit={() => navigation.navigate("EditTask", { taskId: item.id })}
              onDelete={() => askDelete(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Icon name="clipboard-outline" size={26} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>No tasks found</Text>
              <Text style={styles.emptySub}>
                Try changing filters or add a new task.
              </Text>
              <Pressable
                onPress={() => navigation.navigate("CreateTask")}
                style={styles.emptyCta}
              >
                <Text style={styles.emptyCtaText}>Create Task</Text>
              </Pressable>
            </View>
          }
        />

        {/* Modals */}
        <FilterModal
          visible={filterVisible}
          onClose={() => setFilterVisible(false)}
          filter={filter}
          setFilter={setFilter}
        />

        <ConfirmModal
          visible={confirmVisible}
          title="Delete Task"
          message="Are you sure you want to delete this task?"
          onCancel={() => {
            setConfirmVisible(false);
            setSelectedTask(null);
          }}
          onConfirm={doDelete}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: COLORS.bg },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6
  },
  h1: { fontSize: 28, fontWeight: "900", color: COLORS.text },
  subText: { marginTop: 4, color: COLORS.sub, fontSize: 13, fontWeight: "600" },

  addBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  addBtnText: { color: COLORS.primary, fontWeight: "900", fontSize: 14 },

  searchWrap: {
    marginTop: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },
  searchLeft: { flex: 1, flexDirection: "row", alignItems: "center" },
  searchIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  searchInput: { flex: 1, marginLeft: 10, color: COLORS.text, fontWeight: "600" },

  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center"
  },

  emptyBox: {
    marginTop: 28,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    alignItems: "center"
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  emptyTitle: { marginTop: 10, fontSize: 16, fontWeight: "900", color: COLORS.text },
  emptySub: { marginTop: 6, color: COLORS.sub, textAlign: "center" },

  emptyCta: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary
  },
  emptyCtaText: { color: "#fff", fontWeight: "900" }
});
