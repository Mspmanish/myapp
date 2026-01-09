import axios from "axios";
import { Platform } from "react-native";

// Android emulator uses 10.0.2.2 to access localhost
const BASE_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:3001"
    : "http://localhost:3001";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000
});
