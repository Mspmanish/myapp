import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";
import { Formik } from "formik";
import DateTimePicker from "@react-native-community/datetimepicker";
import Icon from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { taskSchema } from "../../utils/validators";
import { toISODate } from "../../utils/date";
import * as tasksApi from "../../services/tasksApi";
import { loadTasks } from "../../store/slices/tasksSlice";

const COLORS = {
  bg: "#f6f7fb",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  danger: "#b3261e"
};

const PRIORITIES = ["High", "Medium", "Low"];

export default function EditTaskScreen({ route, navigation }) {
  const { taskId } = route.params;
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const [task, setTask] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchTask = async () => {
    const data = await tasksApi.fetchTaskById(taskId);
    setTask(data);
  };

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  if (!task) {
    return (
      <View style={[styles.page, styles.centerBox]}>
        <Text style={{ color: COLORS.sub, fontWeight: "800" }}>Loading...</Text>
      </View>
    );
  }

  const canEdit = task.userId === user.id;

  if (!canEdit) {
    return (
      <View style={[styles.page, styles.centerBox]}>
        <View style={styles.forbiddenCard}>
          <Icon name="lock-closed-outline" size={26} color={COLORS.danger} />
          <Text style={styles.forbiddenTitle}>Not allowed</Text>
          <Text style={styles.forbiddenText}>You are not allowed to edit this task.</Text>
          <AppButton title="Go Back" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.h1}>Edit Task</Text>
          <Text style={styles.sub}>Update details and save changes</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Formik
            enableReinitialize
            initialValues={{
              title: task.title || "",
              description: task.description || "",
              dueDate: task.dueDate || "",
              priority: task.priority || "Medium",
              notes: task.notes || ""
            }}
            validationSchema={taskSchema}
            validateOnChange={true}
            validateOnBlur={true}
            validateOnMount={true}
            onSubmit={async (values) => {
              setSaving(true);
              try {
                await tasksApi.updateTask(task.id, {
                  title: values.title.trim(),
                  description: values.description?.trim() || "",
                  dueDate: values.dueDate,
                  priority: values.priority,
                  notes: values.notes?.trim() || ""
                });
                dispatch(loadTasks(user.id));
                navigation.goBack();
              } finally {
                setSaving(false);
              }
            }}
          >
            {({
              values,
              errors,
              touched,
              isValid,
              handleSubmit,
              setFieldValue,
              setFieldTouched
            }) => (
              <View>
                {/* LIVE validation typing */}
                <AppInput
                  label="Task Title"
                  placeholder="Task title"
                  value={values.title}
                  onChangeText={(t) => {
                    setFieldValue("title", t);
                    if (!touched.title) setFieldTouched("title", true, false);
                  }}
                  error={errors.title}
                  touched={touched.title}
                />

                <AppInput
                  label="Description (optional)"
                  placeholder="Short description"
                  value={values.description}
                  onChangeText={(t) => {
                    setFieldValue("description", t);
                    if (!touched.description) setFieldTouched("description", true, false);
                  }}
                  error={errors.description}
                  touched={touched.description}
                />

                {/* Due Date */}
                <Text style={styles.label}>Due Date</Text>
                <Pressable
                  onPress={() => {
                    setShowPicker(true);
                    if (!touched.dueDate) setFieldTouched("dueDate", true, false);
                  }}
                  style={[
                    styles.dateBox,
                    errors.dueDate && touched.dueDate ? styles.dateErr : null
                  ]}
                >
                  <View style={styles.dateLeft}>
                    <View style={styles.dateIcon}>
                      <Icon name="calendar-outline" size={18} color={COLORS.primary} />
                    </View>

                    <Text style={{ color: values.dueDate ? COLORS.text : COLORS.sub, fontWeight: "800" }}>
                      {values.dueDate ? values.dueDate : "Select due date"}
                    </Text>
                  </View>

                  <Icon name="chevron-down" size={18} color={COLORS.sub} />
                </Pressable>

                {errors.dueDate && touched.dueDate ? (
                  <Text style={styles.errText}>{errors.dueDate}</Text>
                ) : null}

                {/* Priority Chips */}
                <Text style={styles.label}>Priority</Text>
                <View style={styles.chipsRow}>
                  {PRIORITIES.map((p) => {
                    const active = values.priority === p;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => {
                          setFieldValue("priority", p);
                          if (!touched.priority) setFieldTouched("priority", true, false);
                        }}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {p}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {errors.priority && touched.priority ? (
                  <Text style={styles.errText}>{errors.priority}</Text>
                ) : null}

                <AppInput
                  label="Notes (optional)"
                  placeholder="Any notes..."
                  value={values.notes}
                  onChangeText={(t) => {
                    setFieldValue("notes", t);
                    if (!touched.notes) setFieldTouched("notes", true, false);
                  }}
                  error={errors.notes}
                  touched={touched.notes}
                />

                <AppButton
                  title="Update Task"
                  loading={saving}
                  onPress={handleSubmit}
                  disabled={!isValid || saving}
                  variant="primary"
                  style={[styles.btn, (!isValid || saving) && styles.btnDisabled]}
                />

                {showPicker ? (
                  <DateTimePicker
                    value={values.dueDate ? new Date(values.dueDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowPicker(false);
                      if (selectedDate) setFieldValue("dueDate", toISODate(selectedDate));
                    }}
                  />
                ) : null}
              </View>
            )}
          </Formik>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },

  container: { padding: 18, paddingBottom: 30, backgroundColor: COLORS.bg },

  header: { marginTop: 6, marginBottom: 12 },
  h1: { fontSize: 28, fontWeight: "900", color: COLORS.text },
  sub: { marginTop: 6, color: COLORS.sub, fontSize: 14 },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2
  },

  label: { marginTop: 2, marginBottom: 8, fontWeight: "900", color: COLORS.text },

  dateBox: {
    height: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6
  },
  dateLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  dateIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },

  chipsRow: { flexDirection: "row", gap: 10, marginBottom: 6 },
  chip: {
    flex: 1,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff"
  },
  chipActive: { backgroundColor: COLORS.primarySoft, borderColor: "#dbeafe" },
  chipText: { color: COLORS.sub, fontWeight: "900" },
  chipTextActive: { color: COLORS.primary },

  dateErr: { borderColor: COLORS.danger },
  errText: { color: COLORS.danger, fontSize: 12, marginBottom: 10, fontWeight: "700" },

  btn: { marginTop: 6 },
  btnDisabled: { opacity: 0.6 },

  centerBox: { alignItems: "center", justifyContent: "center", padding: 18 },
  forbiddenCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: "center"
  },
  forbiddenTitle: { marginTop: 10, fontSize: 16, fontWeight: "900", color: COLORS.text },
  forbiddenText: { marginTop: 6, color: COLORS.sub, textAlign: "center", marginBottom: 12 }
});
