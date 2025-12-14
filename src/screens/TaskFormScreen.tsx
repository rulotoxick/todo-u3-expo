import React, { useState, useCallback, useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { colors, spacing, radius, typography } from "../theme";
import { useTasks } from "../context/TasksContext";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "TaskForm">;

export const TaskFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tasks, addTask, updateTask } = useTasks();
  const editingId = route.params?.taskId;

  const editingTask = useMemo(
    () => tasks.find((t) => t.id === editingId),
    [tasks, editingId]
  );

  const isEditing = Boolean(editingId && editingTask);

  const initialPhoto =
    (editingTask as any)?.imageUrl || editingTask?.photoUri || undefined;

  const initialLocation =
    editingTask?.location ||
    (((editingTask as any)?.latitude != null && (editingTask as any)?.longitude != null)
      ? { latitude: (editingTask as any).latitude, longitude: (editingTask as any).longitude }
      : null);

  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [photoUri, setPhotoUri] = useState<string | undefined>(initialPhoto);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(
    initialLocation
  );

  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert("Validación", "La tarea debe tener un título");
      return;
    }

    setSaving(true);
    try {
      if (isEditing && editingTask) {
        await updateTask(editingTask.id, {
          title,
          description,
          location,
        });

      } else {
        await addTask({
          title,
          description,
          photoUri,
          location,
        });
      }

      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo guardar la tarea.");
    } finally {
      setSaving(false);
    }
  }, [title, description, photoUri, location, isEditing, editingTask, addTask, updateTask, navigation]);

  const handlePickImage = async () => {
    if (isEditing) {
      Alert.alert(
        "Edición",
        "Por ahora la edición no actualiza la foto (depende del backend). Puedes crear una tarea nueva con foto."
      );
      return;
    }

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Debes permitir el acceso a la cámara para tomar una foto.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo abrir la cámara.");
    }
  };

  const handleUseLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Debes permitir el acceso a la ubicación para usar esta función.");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo obtener la ubicación.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isEditing ? "Editar tarea" : "Nueva tarea"}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isEditing
              ? "Actualiza el título, detalles o ubicación."
              : "Define el título, detalles, agrega una foto y registra la ubicación."}
          </Text>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.headerButton, styles.cancelButton]}
              onPress={() => navigation.goBack()}
              disabled={saving}
            >
              <Text style={styles.headerButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.headerButton, styles.saveHeaderButton, saving && { opacity: 0.7 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.background} />
              ) : (
                <Text style={[styles.headerButtonText, styles.saveHeaderButtonText]}>
                  Guardar
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Probar emulador Android"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Descripción (opcional)</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="Detalles, notas, etc."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <View style={styles.row}>
            <TouchableOpacity style={styles.iconButton} onPress={handlePickImage} disabled={saving}>
              <Ionicons name="camera-outline" size={20} color={colors.text} />
              <Text style={styles.iconButtonText}>
                {isEditing ? "Foto (bloqueado)" : "Adjuntar foto"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconButton} onPress={handleUseLocation} disabled={saving}>
              <Ionicons name="location-outline" size={20} color={colors.text} />
              <Text style={styles.iconButtonText}>Usar ubicación</Text>
            </TouchableOpacity>
          </View>

          {!!photoUri && (
            <View style={styles.previewBox}>
              <Text style={styles.label}>Vista previa de la foto</Text>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
            </View>
          )}

          {!!location && (
            <View style={styles.previewBox}>
              <Text style={styles.label}>Ubicación registrada</Text>
              <Text style={styles.locationText}>
                Lat: {location.latitude.toFixed(5)} | Lon: {location.longitude.toFixed(5)}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.saveButton, saving && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.background} />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={colors.background} />
                <Text style={styles.saveButtonText}>
                  {isEditing ? "Guardar cambios" : "Guardar tarea"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  header: { marginBottom: spacing.lg },
  headerTitle: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    color: colors.muted,
    fontSize: typography.body,
    marginBottom: spacing.sm,
  },
  headerActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
  headerButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButton: { backgroundColor: "transparent" },
  saveHeaderButton: { backgroundColor: colors.primary, borderColor: colors.primary },
  headerButtonText: { fontSize: typography.small, color: colors.text, fontWeight: "500" },
  saveHeaderButtonText: { color: colors.background, fontWeight: "600" },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  label: { color: colors.muted, fontSize: typography.small },
  input: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: typography.body,
    marginBottom: spacing.sm,
  },
  inputMultiline: { minHeight: 80, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  iconButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  iconButtonText: { color: colors.text, fontSize: typography.small },

  previewBox: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  previewImage: { width: "100%", height: 180, borderRadius: radius.md },
  locationText: { color: colors.text, fontSize: typography.small },

  saveButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.xs,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: typography.body,
    fontWeight: "600",
  },
});
