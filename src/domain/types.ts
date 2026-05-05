export type ActivityType = 'Certamen' | 'Tarea' | 'Test' | 'Laboratorio';
export type Priority = 'Baja' | 'Media' | 'Crítica';

export interface Activity {
  id: string;
  name: string;
  course: string;
  type: ActivityType;
  date: string; // ISO String
  priority: Priority;
  createdAt: string;
  updatedAt: string;
  completed?: boolean;
  folder_name?: string;
  file_url?: string;
  completed_at?: string;
  weight?: number;
  repo_url?: string;
  grade?: number;
  time_spent_seconds?: number;
}

export interface Flashcard {
  id: string;
  folder_path: string;
  front: string;
  back: string;
  created_at: string;
  dificultad?: 'critica' | 'media' | 'perfecta';
  fallos_consecutivos?: number;
  ultima_revision?: string;
}

export type TimeBlockType = 'Estudio' | 'Entrenamiento' | 'Planes';

export interface TimeBlock {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startHour: number; // 8 to 22 (for 08:00 to 22:00)
  endHour: number; // 9 to 23
  type: TimeBlockType;
  description: string;
}

export interface Course {
  id: string;
  user_id?: string;
  name: string;
  color?: string;
  created_at?: string;
}
