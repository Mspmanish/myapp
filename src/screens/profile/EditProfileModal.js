import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Platform,
  PermissionsAndroid,
  ActivityIndicator
} from "react-native";
import { Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import Icon from "react-native-vector-icons/Ionicons";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";

import AppInput from "../../components/AppInput";
import AppButton from "../../components/AppButton";
import { profileSchema } from "../../utils/validators";
import * as authApi from "../../services/authApi";
import { updateProfileLocal } from "../../store/slices/authSlice";

const COLORS = {
  overlay: "rgba(17,24,39,0.45)",
  card: "#ffffff",
  border: "#eceff3",
  text: "#111827",
  sub: "#6b7280",
  primary: "#3b82f6",
  primarySoft: "#eaf2ff",
  danger: "#b3261e",
  dangerSoft: "#fde8e8"
};

async function requestAndroidPermission(type) {
  if (Platform.OS !== "android") return true;

  try {
    if (type === "camera") {
      const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      return res === PermissionsAndroid.RESULTS.GRANTED;
    }

    const apiLevel = Platform.Version;
    const perm =
      apiLevel >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const res = await PermissionsAndroid.request(perm);
    return res === PermissionsAndroid.RESULTS.GRANTED;
  } catch (e) {
    return false;
  }
}

export default function EditProfileModal({ visible, onClose }) {
  const reduxUser = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(false);
  const [serverError, setServerError] = useState("");
  const [freshUser, setFreshUser] = useState(null);

  // ✅ When modal opens, try fetch user from server (for password)
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!visible || !reduxUser?.id) return;

      setServerError("");
      setFetchingUser(true);

      try {
        // ✅ This should exist in authApi (fix below)
        const u = await authApi.fetchUserById(reduxUser.id);

        if (mounted) {
          if (u) setFreshUser(u);
          else setFreshUser(reduxUser);
        }
      } catch (e) {
        // ✅ fallback redux user (no blocking)
        if (mounted) setFreshUser(reduxUser);
        // ✅ do NOT spam error; only a small note if you want
        // setServerError("Could not load password from server. Check BASE_URL.");
      } finally {
        if (mounted) setFetchingUser(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [visible, reduxUser?.id]);

  const user = freshUser || reduxUser;

  // ✅ Prefill password ONLY if server returned it, otherwise empty
  const initialValues = useMemo(
    () => ({
      name: user?.name || "",
      email: user?.email || "",
      password: user?.password || "", // if server returns password it will show
      profileImage: user?.profileImage || ""
    }),
    [user]
  );

  const pickFromGallery = async (setFieldValue) => {
    setServerError("");
    const ok = await requestAndroidPermission("gallery");
    if (!ok) {
      setServerError("Gallery permission denied");
      return;
    }

    const res = await launchImageLibrary({
      mediaType: "photo",
      selectionLimit: 1,
      quality: 0.85,
      maxWidth: 900,
      maxHeight: 900
    });

    if (res?.didCancel) return;
    const asset = res?.assets?.[0];
    if (asset?.uri) setFieldValue("profileImage", asset.uri);
  };

  const pickFromCamera = async (setFieldValue) => {
    setServerError("");
    const ok = await requestAndroidPermission("camera");
    if (!ok) {
      setServerError("Camera permission denied");
      return;
    }

    const res = await launchCamera({
      mediaType: "photo",
      cameraType: "back",
      quality: 0.85,
      maxWidth: 900,
      maxHeight: 900,
      saveToPhotos: true
    });

    if (res?.didCancel) return;
    const asset = res?.assets?.[0];
    if (asset?.uri) setFieldValue("profileImage", asset.uri);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Edit Profile</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Icon name="close" size={18} color={COLORS.sub} />
            </Pressable>
          </View>

          {fetchingUser ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.loaderText}>Loading profile...</Text>
            </View>
          ) : (
            <Formik
              enableReinitialize
              initialValues={initialValues}
              validationSchema={profileSchema}
              validateOnChange={true}
              validateOnBlur={true}
              validateOnMount={true}
              onSubmit={async (values) => {
                setServerError("");
                setLoading(true);
                try {
                  const payload = {
                    name: values.name.trim(),
                    profileImage: values.profileImage || ""
                  };

                  // ✅ if password empty, keep old password
                  if (values.password?.trim()) payload.password = values.password.trim();
                  else if (user?.password) payload.password = user.password;

                  const updated = await authApi.updateUser(user.id, payload);

                  dispatch(
                    updateProfileLocal({
                      name: updated.name,
                      profileImage: updated.profileImage || payload.profileImage || ""
                    })
                  );

                  onClose();
                } catch (e) {
                  setServerError("Update failed. Check server.");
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
                <View style={{ marginTop: 10 }}>
                  {/* Avatar + Picker */}
                  <View style={styles.avatarRow}>
                    <View style={styles.avatarWrap}>
                      <Image
                        source={
                          values.profileImage
                            ? { uri: values.profileImage }
                            : require("../../assets/images/default-avatar.png")
                        }
                        style={styles.avatar}
                      />
                      <View style={styles.avatarBadge}>
                        <Icon name="camera-outline" size={16} color={COLORS.primary} />
                      </View>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.avatarTitle}>Profile Photo</Text>
                      <Text style={styles.avatarSub}>Choose from gallery or camera</Text>

                      <View style={styles.photoBtnsRow}>
                        <Pressable
                          onPress={() => pickFromGallery(setFieldValue)}
                          style={styles.photoBtn}
                        >
                          <Icon name="images-outline" size={18} color={COLORS.primary} />
                          <Text style={styles.photoBtnText}>Gallery</Text>
                        </Pressable>

                        <Pressable
                          onPress={() => pickFromCamera(setFieldValue)}
                          style={styles.photoBtn}
                        >
                          <Icon name="camera-outline" size={18} color={COLORS.primary} />
                          <Text style={styles.photoBtnText}>Camera</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>

                  {/* LIVE Validation Inputs */}
                  <AppInput
                    label="Name"
                    placeholder="Enter name"
                    value={values.name}
                    onChangeText={(t) => {
                      setFieldValue("name", t);
                      if (!touched.name) setFieldTouched("name", true, false);
                    }}
                    error={errors.name}
                    touched={touched.name}
                  />

                  <AppInput label="Email (not editable)" value={values.email} editable={false} />

                  {/* ✅ password prefills if server has it, editable always */}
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
                      <Icon name="alert-circle-outline" size={18} color={COLORS.danger} />
                      <Text style={styles.errText}>{serverError}</Text>
                    </View>
                  ) : null}

                  <View style={styles.btnRow}>
                    <AppButton
                      title="Cancel"
                      variant="secondary"
                      style={{ flex: 1 }}
                      onPress={onClose}
                    />
                    <AppButton
                      title="Save"
                      variant="primary"
                      style={{ flex: 1 }}
                      loading={loading}
                      disabled={!isValid || loading}
                      onPress={handleSubmit}
                    />
                  </View>
                </View>
              )}
            </Formik>
          )}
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
    padding: 18
  },
  card: {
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
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border
  },

  loaderBox: { paddingVertical: 18, alignItems: "center", gap: 8 },
  loaderText: { color: COLORS.sub, fontWeight: "800" },

  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    borderRadius: 18
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center"
  },
  avatar: { width: 66, height: 66, borderRadius: 22, backgroundColor: "#ddd" },
  avatarBadge: {
    position: "absolute",
    right: -6,
    bottom: -6,
    width: 30,
    height: 30,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center"
  },
  avatarTitle: { fontWeight: "900", color: COLORS.text, fontSize: 14 },
  avatarSub: { marginTop: 4, color: COLORS.sub, fontWeight: "700", fontSize: 12 },

  photoBtnsRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  photoBtn: {
    flex: 1,
    height: 42,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: "#dbeafe",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  photoBtnText: { fontWeight: "900", color: COLORS.primary },

  errorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: "#f6b8b8",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 10
  },
  errText: { color: COLORS.danger, fontWeight: "900", flex: 1 },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 2 }
});
