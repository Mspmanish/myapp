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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { loginSchema } from "../../utils/validators";
import * as authApi from "../../services/authApi";
import { loginSuccess } from "../../store/slices/authSlice";

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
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
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Login to continue</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={loginSchema}
            validateOnChange={true}
            validateOnBlur={true}
            validateOnMount={true}
            onSubmit={async (values) => {
              setServerError("");
              setLoading(true);

              try {
                const { ok, user, message } = await authApi.loginUser(
                  values.email.trim().toLowerCase(),
                  values.password
                );

                if (!ok) {
                  setServerError(message || "Invalid credentials");
                  setLoading(false);
                  return;
                }

                const fakeToken = `token_${user.id}_${Date.now()}`;

                await AsyncStorage.setItem("userId", String(user.id));
                await AsyncStorage.setItem("token", fakeToken);

                dispatch(
                  loginSuccess({
                    user: {
                      id: user.id,
                      name: user.name,
                      email: user.email,
                      profileImage: user.profileImage || "",
                       password: user.password || "" 
                    },
                    token: fakeToken
                  })
                );
              } catch (e) {
                setServerError("Login failed. Check server.");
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
                  placeholder="Enter password"
                  secureTextEntry
                  value={values.password}
                  onChangeText={(t) => {
                    setFieldValue("password", t);
                    if (!touched.password) setFieldTouched("password", true, false);
                  }}
                  error={errors.password}
                  touched={touched.password}
                />

                {serverError ? (
                  <View style={styles.errorChip}>
                    <Text style={styles.errorText}>{serverError}</Text>
                  </View>
                ) : null}

                <AppButton
                  title="Login"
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

                <Pressable onPress={() => navigation.navigate("Signup")} style={styles.signupBtn}>
                  <Text style={styles.signupText}>
                    Don’t have an account? <Text style={styles.signupBold}>Sign up</Text>
                  </Text>
                </Pressable>
              </View>
            )}
          </Formik>
        </View>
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

  signupBtn: { paddingVertical: 10 },
  signupText: { textAlign: "center", color: "#333" },
  signupBold: { fontWeight: "900", color: "#111" }
});
