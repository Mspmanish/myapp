import React, { useState } from "react";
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

export default function CreateTaskScreen({ navigation }) {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.h1}>Create Task</Text>
          <Text style={styles.sub}>Add details below to create a new task</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Formik
            initialValues={{
              title: "",
              description: "",
              dueDate: "",
              priority: "Medium",
              notes: ""
            }}
            validationSchema={taskSchema}
            validateOnChange={true}
            validateOnBlur={true}
            validateOnMount={true}
            onSubmit={async (values) => {
              setLoading(true);
              try {
                await tasksApi.createTask({
                  userId: user.id,
                  title: values.title.trim(),
                  description: values.description?.trim() || "",
                  dueDate: values.dueDate,
                  priority: values.priority,
                  status: "incomplete",
                  notes: values.notes?.trim() || ""
                });

                dispatch(loadTasks(user.id));
                navigation.goBack();
              } finally {
                setLoading(false);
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
                  placeholder="e.g. Finish assignment"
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
                    <Text style={{ color: values.dueDate ? COLORS.text : COLORS.sub, fontWeight: "700" }}>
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
                  title="Save Task"
                  loading={loading}
                  onPress={handleSubmit}
                  disabled={!isValid || loading}
                  style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
                />

                {showPicker ? (
                  <DateTimePicker
                    value={new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowPicker(false);
                      if (selectedDate) {
                        setFieldValue("dueDate", toISODate(selectedDate));
                      }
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
  chipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: "#dbeafe"
  },
  chipText: { color: COLORS.sub, fontWeight: "900" },
  chipTextActive: { color: COLORS.primary },

  dateErr: { borderColor: COLORS.danger },
  errText: { color: COLORS.danger, fontSize: 12, marginBottom: 10, fontWeight: "700" },

  btn: { marginTop: 6, backgroundColor: COLORS.primary },
  btnDisabled: { opacity: 0.6 }
});
