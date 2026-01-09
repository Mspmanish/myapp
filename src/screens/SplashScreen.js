import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Image
          source={require("../assets/images/default-avatar.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Task Manager</Text>
        <Text style={styles.sub}>Loading...</Text>
        <ActivityIndicator style={{ marginTop: 12 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f6f7fb", alignItems: "center", justifyContent: "center", padding: 18 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 18, alignItems: "center", width: "100%", maxWidth: 360, borderWidth: 1, borderColor: "#eceff3" },
  logo: { width: 64, height: 64, borderRadius: 18 },
  title: { marginTop: 10, fontSize: 22, fontWeight: "900", color: "#111" },
  sub: { marginTop: 6, color: "#444" }
});
