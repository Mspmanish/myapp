import React from "react";
import { useSelector } from "react-redux";
import AuthStack from "./AuthStack";
import AppStack from "./AppStack";

export default function RootNavigator() {
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);
  return isLoggedIn ? <AppStack /> : <AuthStack />;
}
