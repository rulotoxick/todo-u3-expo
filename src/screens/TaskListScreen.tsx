import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  GestureResponderEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius, typography } from "../theme";
import { useTasks } from "../context/TasksContext";
import { useAuth } from "../context/AuthContext";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Tasks">;

export const TaskListScreen: React.FC<Props> = ({ navigation }) => {
  const { tasks, toggleTask, deleteTask, loading, error, reload } = useTasks();
  const { logout } = useAuth();

  const handleToggle = (id: string) => async (e: GestureResponderEvent) => {
    e.stopPropagation();
    await toggleTask(id);
  };

  const handleDelete = (id: string) => async () => {
    await deleteTask(id);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.headerCard}>
          <View style={{ flex: 1, paddingRight: spacing.md }}>
            <Text style={styles.headerTitle}>Bienvenido de nuevo 👋</Text>
            <Text style={styles.headerSubtitle}>
              Gestiona tus tareas U3 conectadas al backend.
            </Text>

            {/* Estado de carga/errores */}
            {loading && (
              <Text style={styles.statusText}>Cargando tareas...</Text>
            )}
            {!!error && <Text style={styles.errorText}>{error}</Text>}
          </View>

          <View style={{ alignItems: "flex-end", gap: 8 }}>
            <Ionicons name="sparkles-outline" size={28} color={colors.accent} />
            <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={18} color={colors.text} />
              <Text style={styles.logoutText}>Salir</Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: spacing.md, paddingBottom: 120 }}
          refreshing={loading}
          onRefresh={reload}
          ListHeaderComponent={
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Hoy</Text>
              <Text style={styles.sectionCount}>{tasks.length} tareas</Text>
            </View>
          }
          renderItem={({ item }) => {
            const img = (item as any).imageUrl || item.photoUri;

            const loc =
              item.location ||
              (((item as any).latitude != null && (item as any).longitude != null)
                ? { latitude: (item as any).latitude, longitude: (item as any).longitude }
                : null);

            return (
              <TouchableOpacity
                onPress={() => navigation.navigate("TaskForm", { taskId: item.id })}
                onLongPress={handleDelete(item.id)}
                style={[styles.taskCard, item.done && styles.taskCardDone]}
              >
                <View style={styles.taskContent}>
                  <View style={styles.taskTopRow}>
                    <View style={styles.taskLeft}>
                      <TouchableOpacity
                        onPress={handleToggle(item.id)}
                        style={[styles.checkCircle, item.done && styles.checkCircleDone]}
                      >
                        {item.done && (
                          <Ionicons name="checkmark" size={16} color={colors.background} />
                        )}
                      </TouchableOpacity>

                      <Text style={[styles.taskTitle, item.done && styles.taskTitleDone]}>
                        {item.title}
                      </Text>
                    </View>

                    <View style={styles.taskMetaIcons}>
                      {img && (
                        <Ionicons name="camera-outline" size={16} color={colors.muted} />
                      )}
                      {loc && (
                        <Ionicons name="location-outline" size={16} color={colors.muted} />
                      )}
                      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                    </View>
                  </View>

                  {img && <Image source={{ uri: img }} style={styles.thumbnail} />}

                  {loc && (
                    <Text style={styles.locationText}>
                      Ubicación: {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="leaf-outline" size={32} color={colors.muted} />
              <Text style={styles.emptyText}>
                Aún no hay tareas. Crea la primera para comenzar 🌱
              </Text>
            </View>
          }
        />

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("TaskForm", {})}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={28} color={colors.background} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  headerCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    color: colors.muted,
    fontSize: typography.body,
  },
  statusText: {
    marginTop: 10,
    color: colors.muted,
    fontSize: typography.small,
  },
  errorText: {
    marginTop: 10,
    color: "tomato",
    fontSize: typography.small,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  logoutText: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: "600",
  },
  sectionHeader: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.subtitle,
    fontWeight: "600",
  },
  sectionCount: {
    color: colors.muted,
    fontSize: typography.small,
  },
  taskCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  taskCardDone: {
    opacity: 0.7,
  },
  taskContent: {
    gap: spacing.xs,
  },
  taskTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleDone: {
    backgroundColor: colors.primary,
  },
  taskTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "500",
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: colors.muted,
  },
  taskMetaIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  thumbnail: {
    marginTop: spacing.xs,
    width: "100%",
    height: 120,
    borderRadius: radius.md,
  },
  locationText: {
    marginTop: 2,
    color: colors.muted,
    fontSize: typography.small,
  },
  emptyState: {
    marginTop: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.muted,
    fontSize: typography.body,
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.lg,
    width: 54,
    height: 54,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
