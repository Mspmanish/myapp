import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from "react-native-vector-icons/Ionicons";

import TaskListScreen from "../screens/tasks/TaskListScreen";
import MyTasksScreen from "../screens/tasks/MyTasksScreen";
import ProfileScreen from "../screens/profile/ProfileScreen";

const Tab = createBottomTabNavigator();

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { height: 60, paddingBottom: 8, paddingTop: 8 },
        tabBarIcon: ({ focused, size, color }) => {
          let name = "home-outline";
          if (route.name === "Home") name = focused ? "home" : "home-outline";
          if (route.name === "MyTasks") name = focused ? "list" : "list-outline";
          if (route.name === "Profile") name = focused ? "person" : "person-outline";
          return <Icon name={name} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={TaskListScreen} />
      <Tab.Screen name="MyTasks" component={MyTasksScreen} options={{ title: "My Tasks" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
