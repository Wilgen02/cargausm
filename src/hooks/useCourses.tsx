import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Course } from '../domain/types';
import { storageService } from '../services/storageService';

interface CoursesContextType {
  courses: Course[];
  isLoading: boolean;
  error: string | null;
  addCourse: (name: string, color?: string) => Promise<void>;
  removeCourse: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const CoursesContext = createContext<CoursesContextType | undefined>(undefined);

export function CoursesProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await storageService.getCourses();
      setCourses(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar los ramos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addCourse = async (name: string, color?: string) => {
    try {
      const newCourse = await storageService.addCourse(name, color);
      setCourses(prev => [...prev, newCourse]);
    } catch (err) {
      setError('Error al agregar el ramo');
    }
  };

  const removeCourse = async (id: string) => {
    try {
      await storageService.deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      setError('Error al eliminar el ramo');
    }
  };

  return (
    <CoursesContext.Provider value={{
      courses, isLoading, error, addCourse, removeCourse, refresh: fetchData
    }}>
      {children}
    </CoursesContext.Provider>
  );
}

export function useCourses() {
  const context = useContext(CoursesContext);
  if (context === undefined) {
    throw new Error('useCourses must be used within a CoursesProvider');
  }
  return context;
}
