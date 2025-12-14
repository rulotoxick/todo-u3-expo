import React from "react";
import { ActivityIndicator, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "./context/AuthContext";
import { colors } from "./theme";

import { LoginScreen } from "./screens/LoginScreen";
import { TaskListScreen } from "./screens/TaskListScreen";
import { TaskFormScreen } from "./screens/TaskFormScreen";

export type AuthStackParamList = {
  Login: undefined;
};

export type RootStackParamList = {
  Tasks: undefined;
  TaskForm: { taskId?: string };
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthStack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontSize: 18, fontWeight: "700" },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <AuthStack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: "Iniciar sesión" }}
        />
      </AuthStack.Navigator>
    );
  }

  return (
    <AppStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontSize: 18, fontWeight: "700" },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <AppStack.Screen
        name="Tasks"
        component={TaskListScreen}
        options={{ title: "Mi Todo U3" }}
      />
      <AppStack.Screen
        name="TaskForm"
        component={TaskFormScreen}
        options={{ title: "Nueva tarea" }}
      />
    </AppStack.Navigator>
  );
};
