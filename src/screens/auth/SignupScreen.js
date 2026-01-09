import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";
import { Formik } from "formik";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import SuccessModal from "../../components/SuccessModal";
import { signupSchema } from "../../utils/validators";
import * as authApi from "../../services/authApi";

export default function SignupScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [serverError, setServerError] = useState("");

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
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Sign up to start managing your tasks</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Formik
            initialValues={{ name: "", email: "", password: "", confirmPassword: "" }}
            validationSchema={signupSchema}
            validateOnChange={true}
            validateOnBlur={true}
            validateOnMount={true}
            onSubmit={async (values) => {
              setServerError("");
              setLoading(true);

              try {
                const email = values.email.trim().toLowerCase();

                const exists = await authApi.checkEmailExists(email);
                if (exists) {
                  setServerError("Email already exists");
                  setLoading(false);
                  return;
                }

                await authApi.signupUser({
                  name: values.name.trim(),
                  email,
                  password: values.password,
                  profileImage: ""
                });

                setSuccessVisible(true);
              } catch (e) {
                setServerError("Signup failed. Check server.");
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
                {/* LIVE validation: touch on first type */}
                <AppInput
                  label="Full Name"
                  placeholder="e.g. Rohit Sharma"
                  value={values.name}
                  onChangeText={(t) => {
                    setFieldValue("name", t);
                    if (!touched.name) setFieldTouched("name", true, false);
                  }}
                  error={errors.name}
                  touched={touched.name}
                />

                <AppInput
                  label="Email"
                  placeholder="e.g. rohit@gmail.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={values.email}
                  onChangeText={(t) => {
                    const v = t.replace(/\s/g, "");
                    setFieldValue("email", v);
                    if (!touched.email) setFieldTouched("email", true, false);
                  }}
                  error={errors.email}
                  touched={touched.email}
                />

                <AppInput
                  label="Password"
                  placeholder="Create password"
                  secureTextEntry
                  value={values.password}
                  onChangeText={(t) => {
                    setFieldValue("password", t);
                    if (!touched.password) setFieldTouched("password", true, false);
                  }}
                  error={errors.password}
                  touched={touched.password}
                />

                <AppInput
                  label="Confirm Password"
                  placeholder="Re-enter password"
                  secureTextEntry
                  value={values.confirmPassword}
                  onChangeText={(t) => {
                    setFieldValue("confirmPassword", t);
                    if (!touched.confirmPassword)
                      setFieldTouched("confirmPassword", true, false);
                  }}
                  error={errors.confirmPassword}
                  touched={touched.confirmPassword}
                />

                {serverError ? (
                  <View style={styles.errorChip}>
                    <Text style={styles.errorText}>{serverError}</Text>
                  </View>
                ) : null}

                <AppButton
                  title="Create Account"
                  loading={loading}
                  onPress={handleSubmit}
                  disabled={!isValid || loading}
                  style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
                />

                <View style={styles.dividerRow}>
                  <View style={styles.divider} />
                  <Text style={styles.dividerText}>OR</Text>
                  <View style={styles.divider} />
                </View>

                <Pressable onPress={() => navigation.navigate("Login")} style={styles.loginBtn}>
                  <Text style={styles.loginText}>
                    Already have an account? <Text style={styles.loginBold}>Login</Text>
                  </Text>
                </Pressable>
              </View>
            )}
          </Formik>
        </View>

        <SuccessModal
          visible={successVisible}
          title="Signup Successful"
          message="Your account has been created. Please login."
          onClose={() => {
            setSuccessVisible(false);
            navigation.replace("Login");
          }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f6f7fb" },

  // Center vertically + horizontally
  container: {
    flexGrow: 1,
    padding: 18,
    paddingBottom: 30,
    justifyContent: "center",
    alignItems: "center"
  },

  // Center header
  header: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    marginBottom: 14
  },
  title: { fontSize: 30, fontWeight: "900", color: "#111", textAlign: "center" },
  subtitle: { marginTop: 6, fontSize: 14, color: "#444", textAlign: "center" },

  // Card centered
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eceff3",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3
  },

  errorChip: {
    backgroundColor: "#fde8e8",
    borderWidth: 1,
    borderColor: "#f6b8b8",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 12
  },
  errorText: { color: "#b3261e", fontWeight: "800", fontSize: 13 },

  btn: { marginTop: 4 },
  btnDisabled: { opacity: 0.6 },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    marginBottom: 6
  },
  divider: { flex: 1, height: 1, backgroundColor: "#eceff3" },
  dividerText: { fontSize: 12, fontWeight: "800", color: "#777" },

  loginBtn: { paddingVertical: 10 },
  loginText: { textAlign: "center", color: "#333" },
  loginBold: { fontWeight: "900", color: "#111" }
});
