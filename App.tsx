import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { AppNavigator } from "./src/AppNavigator";
import { TasksProvider } from "./src/context/TasksContext";
import { AuthProvider } from "./src/context/AuthContext";

export default function App() {
  return (
<AuthProvider>
  <TasksProvider>
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  </TasksProvider>
</AuthProvider>

  );
}
