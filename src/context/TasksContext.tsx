import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { Task } from "../types";
import { TaskService } from "../services/api";
import { useAuth } from "./AuthContext";

type TasksContextValue = {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;

  addTask: (data: {
    title: string;
    description?: string;
    photoUri?: string;
    location?: { latitude: number; longitude: number } | null;
  }) => Promise<void>;

  updateTask: (
    id: string,
    data: {
      title?: string;
      description?: string;
      photoUri?: string;
      location?: { latitude: number; longitude: number } | null;
    }
  ) => Promise<void>;

  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
};

const TasksContext = createContext<TasksContextValue | undefined>(undefined);

export const TasksProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { token } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = async () => {
    if (!token) {
      setTasks([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await TaskService.getTasks();
      const list = Array.isArray(data) ? data : (data as any)?.data;

      setTasks(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const status = e?.response?.status;
      const msg =
        status === 401
          ? "Sesión inválida (401). Cierra sesión e inicia de nuevo."
          : status === 404
          ? "Endpoint de tareas no encontrado (404). Revisa si es /tasks o /todos."
          : "No se pudieron cargar las tareas";

      console.error("Error cargando tareas:", e?.response?.data || e?.message || e);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const reload = async () => {
    await loadTasks();
  };
  useEffect(() => {
    loadTasks();
  }, [token]);

  const addTask: TasksContextValue["addTask"] = async (data) => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("title", data.title.trim());

      if (data.description) {
        formData.append("description", data.description.trim());
      }

      if (data.location) {
        formData.append("latitude", String(data.location.latitude));
        formData.append("longitude", String(data.location.longitude));
      }

      if (data.photoUri) {
        formData.append(
          "image",
          {
            uri: data.photoUri,
            name: "photo.jpg",
            type: "image/jpeg",
          } as any
        );
      }

      const created = await TaskService.createTask(formData);

  
      const task = (created as any)?.data ?? created;

      setTasks((prev) => [task, ...prev]);
    } catch (e: any) {
      console.error("Error creando tarea:", e?.response?.data || e?.message || e);
      setError("No se pudo crear la tarea");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const updateTask: TasksContextValue["updateTask"] = async (id, data) => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const body: any = {};

      if (data.title !== undefined) body.title = data.title.trim();
      if (data.description !== undefined) body.description = data.description.trim() || undefined;
      if (data.location !== undefined) body.location = data.location;

      const updated = await TaskService.updateTask(id, body);
      const task = (updated as any)?.data ?? updated;

      setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
    } catch (e: any) {
      console.error("Error actualizando tarea:", e?.response?.data || e?.message || e);
      setError("No se pudo actualizar la tarea");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const toggleTask: TasksContextValue["toggleTask"] = async (id) => {
    if (!token) return;

    setError(null);

    const current = tasks.find((t) => t.id === id);
    if (!current) return;


    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

    try {
      const updated = await TaskService.updateTask(id, { done: !current.done } as any);
      const task = (updated as any)?.data ?? updated;

      setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
    } catch (e: any) {
      console.error("Error toggle:", e?.response?.data || e?.message || e);
      // revertir
      setTasks((prev) => prev.map((t) => (t.id === id ? current : t)));
      setError("No se pudo cambiar el estado");
      throw e;
    }
  };

  const deleteTask: TasksContextValue["deleteTask"] = async (id) => {
    if (!token) return;

    setLoading(true);
    setError(null);

    const backup = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await TaskService.deleteTask(id);
    } catch (e: any) {
      console.error("Error eliminando:", e?.response?.data || e?.message || e);
      setTasks(backup);
      setError("No se pudo eliminar la tarea");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo<TasksContextValue>(
    () => ({
      tasks,
      loading,
      error,
      reload,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
    }),
    [tasks, loading, error]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};

export const useTasks = (): TasksContextValue => {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks debe usarse dentro de TasksProvider");
  return ctx;
};
