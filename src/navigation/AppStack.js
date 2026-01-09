import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AppTabs from "./AppTabs";
import TaskDetailScreen from "../screens/tasks/TaskDetailScreen";
import CreateTaskScreen from "../screens/tasks/CreateTaskScreen";
import EditTaskScreen from "../screens/tasks/EditTaskScreen";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: "Task Detail" }} />
      <Stack.Screen name="CreateTask" component={CreateTaskScreen} options={{ title: "Create Task" }} />
      <Stack.Screen name="EditTask" component={EditTaskScreen} options={{ title: "Edit Task" }} />
    </Stack.Navigator>
  );
}
