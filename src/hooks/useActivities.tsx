import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Activity, TimeBlock } from '../domain/types';
import { storageService } from '../services/storageService';

interface ActivitiesContextType {
  activities: Activity[];
  timeBlocks: TimeBlock[];
  isLoading: boolean;
  error: string | null;
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateActivity: (id: string, updates: Partial<Activity>) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  addTimeBlock: (block: Omit<TimeBlock, 'id'>) => Promise<void>;
  removeTimeBlock: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  deliverActivity: (id: string, file?: File | null, folderName?: string) => Promise<void>;
}

const ActivitiesContext = createContext<ActivitiesContextType | undefined>(undefined);

export function ActivitiesProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [activitiesData, blocksData] = await Promise.all([
        storageService.getActivities(),
        storageService.getTimeBlocks()
      ]);
      
      activitiesData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setActivities(activitiesData);
      setTimeBlocks(blocksData);
      setError(null);
    } catch (err) {
      setError('Error al cargar los datos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addActivity = async (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newActivity = await storageService.addActivity(activity);
      setActivities(prev => [...prev, newActivity].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    } catch (err) {
      setError('Error al agregar actividad');
    }
  };

  const updateActivity = async (id: string, updates: Partial<Activity>) => {
    try {
      const updated = await storageService.updateActivity(id, updates);
      setActivities(prev => prev.map(a => a.id === id ? updated : a).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    } catch (err) {
      setError('Error al actualizar actividad');
    }
  };

  const removeActivity = async (id: string) => {
    try {
      await storageService.deleteActivity(id);
      setActivities(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setError('Error al eliminar actividad');
    }
  };

  const addTimeBlock = async (block: Omit<TimeBlock, 'id'>) => {
    try {
      const newBlock = await storageService.addTimeBlock(block);
      setTimeBlocks(prev => [...prev, newBlock]);
    } catch (err) {
      setError('Error al agregar bloque de tiempo');
    }
  };

  const removeTimeBlock = async (id: string) => {
    try {
      await storageService.deleteTimeBlock(id);
      setTimeBlocks(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      setError('Error al eliminar bloque de tiempo');
    }
  };

  const deliverActivity = async (id: string, file?: File | null, folderName?: string) => {
    try {
      let fileUrl = undefined;
      let finalFolderName = folderName || 'General';

      if (file) {
        fileUrl = await storageService.uploadDeliveryFile(file, finalFolderName);
      }

      const updates: Partial<Activity> = {
        completed: true,
        completed_at: new Date().toISOString(),
        folder_name: finalFolderName,
        ...(fileUrl ? { file_url: fileUrl } : {})
      };

      const updated = await storageService.updateActivity(id, updates);
      setActivities(prev => prev.map(a => a.id === id ? updated : a).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    } catch (err) {
      console.error(err);
      setError('Error al entregar actividad');
      throw err;
    }
  };

  return (
    <ActivitiesContext.Provider value={{
      activities, timeBlocks, isLoading, error,
      addActivity, updateActivity, removeActivity,
      addTimeBlock, removeTimeBlock, refresh: fetchData,
      deliverActivity
    }}>
      {children}
    </ActivitiesContext.Provider>
  );
}

export function useActivities() {
  const context = useContext(ActivitiesContext);
  if (context === undefined) {
    throw new Error('useActivities must be used within an ActivitiesProvider');
  }
  return context;
}
