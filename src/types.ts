export type Task = {
  id: string;

  title: string;
  description?: string;

  done: boolean;

  createdAt: string;
  updatedAt?: string;

  photoUri?: string;

  imageUrl?: string;

  location?: {
    latitude: number;
    longitude: number;
  } | null;

  latitude?: number | null;
  longitude?: number | null;
};
