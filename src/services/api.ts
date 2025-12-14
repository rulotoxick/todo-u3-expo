import axios from "axios";
import { Task } from "../types";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  console.warn("⚠️ EXPO_PUBLIC_API_URL no está configurada (.env)");
}

export const api = axios.create({
  baseURL: API_URL || "https://todo-list.dobleb.cl",
});

// Poner/quitar token en todos los requests
export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};


export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success?: boolean;
  data?: {
    token?: string;
    user?: any;
  };
  token?: string;
  user?: any;
};

export const AuthService = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>("/auth/login", {
      email: payload.email,
      password: payload.password,
    });
    return data;
  },

  register: async (payload: LoginPayload): Promise<any> => {
    const { data } = await api.post("/auth/register", {
      email: payload.email,
      password: payload.password,
    });
    return data;
  },
};


export const TaskService = {
  getTasks: async (): Promise<Task[]> => {
    const { data } = await api.get<Task[]>("/tasks");
    return data;
  },

  createTask: async (formData: FormData): Promise<Task> => {
    const { data } = await api.post<Task>("/tasks", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  updateTask: async (id: string, body: Partial<Task>): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}`, body);
    return data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
