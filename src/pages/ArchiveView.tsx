import { useMemo, useState } from 'react';
import { useActivities } from '../hooks/useActivities';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Folder, FileText, ExternalLink, Calendar, CheckCircle, Edit2, Trash2, ChevronDown, ChevronUp, Github } from 'lucide-react';
import { cn } from '../lib/utils';
import { Activity } from '../domain/types';
import { ActivityFormModal } from '../components/Dashboard/ActivityFormModal';

export function ArchiveView() {
  const { activities, isLoading, updateActivity, removeActivity } = useActivities();
  const [editingActivity, setEditingActivity] = useState<Activity | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});

  const completedActivities = useMemo(() => {
    return activities.filter(a => a.completed);
  }, [activities]);

  const groupedActivities = useMemo(() => {
    const groups: Record<string, Activity[]> = {};
    completedActivities.forEach(activity => {
      const folder = activity.folder_name || 'General';
      if (!groups[folder]) groups[folder] = [];
      groups[folder].push(activity);
    });
    return groups;
  }, [completedActivities]);

  // Initialize folders as collapsed by default
  useMemo(() => {
    const initialCollapsed: Record<string, boolean> = {};
    Object.keys(groupedActivities).forEach(folder => {
      initialCollapsed[folder] = true;
    });
    setCollapsedFolders(prev => ({...initialCollapsed, ...prev}));
  }, [groupedActivities]);

  const toggleFolder = (folderName: string) => {
    setCollapsedFolders(prev => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setIsModalOpen(true);
  };

  const handleSave = async (activityUpdate: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingActivity) {
      await updateActivity(editingActivity.id, activityUpdate);
    }
    setIsModalOpen(false);
    setEditingActivity(undefined);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("¿Seguro que quieres eliminar esta actividad del archivo?")) {
      await removeActivity(id);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-64 bg-slate-800 rounded-lg"></div>
        <div className="space-y-4">
          <div className="h-16 bg-slate-800 rounded-xl"></div>
          <div className="h-16 bg-slate-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (completedActivities.length === 0) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-100">Archivo y Entregados</h2>
          <p className="text-slate-400 text-sm mt-1">Historial de tus evaluaciones y trabajos entregados</p>
        </div>
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-center justify-center text-center p-6">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-slate-300 font-medium text-lg">Aún no hay entregas</h3>
          <p className="text-slate-500 max-w-sm mt-2">
            Cuando marques un certamen como completado o entregues una tarea, aparecerán aquí agrupados por carpeta.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] pb-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-100">Archivo y Entregados</h2>
        <p className="text-slate-400 text-sm mt-1">Historial de tus evaluaciones y trabajos entregados</p>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedActivities).map(([folderName, items]) => {
          const isCollapsed = collapsedFolders[folderName];
          return (
            <div key={folderName} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all">
              <button 
                onClick={() => toggleFolder(folderName)}
                className="w-full bg-slate-800/50 hover:bg-slate-800 px-6 py-4 flex items-center gap-3 transition-colors focus:outline-none"
              >
                <Folder className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-slate-200 text-lg">{folderName}</h3>
                <div className="flex items-center gap-3 ml-auto">
                  <span className="bg-slate-900 text-slate-400 text-xs px-2.5 py-0.5 rounded-full border border-slate-700">
                    {items.length} {items.length === 1 ? 'ítem' : 'ítems'}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  ) : (
                    <ChevronUp className="w-5 h-5 text-slate-500" />
                  )}
                </div>
              </button>
              
              {!isCollapsed && (
                <div className="divide-y divide-slate-800/50 border-t border-slate-800">
                  {items.sort((a, b) => new Date(b.completed_at || b.date).getTime() - new Date(a.completed_at || a.date).getTime()).map(activity => (
                    <div key={activity.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/20 transition-colors group">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1.5">
                          <span className="text-xs font-medium uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                            {activity.type}
                          </span>
                          <span className="text-emerald-400 text-xs font-medium flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Completado
                          </span>
                          {activity.grade !== undefined && activity.grade !== null && (
                            <span className={cn(
                              "text-xs font-medium flex items-center gap-1 px-2 py-0.5 rounded-md border",
                              activity.grade >= 55 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            )}>
                              Nota: {activity.grade}
                            </span>
                          )}
                        </div>
                        <h4 className="text-slate-100 font-medium text-lg truncate mb-1">{activity.name}</h4>
                        <p className="text-sm text-slate-500 mb-3">{activity.course}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          {activity.completed_at && (
                            <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800/50">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500/70" />
                              <span>Entregado: {format(parseISO(activity.completed_at), "dd MMM yyyy, HH:mm", { locale: es })}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800/50">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            <span>Vencimiento original: {format(parseISO(activity.date), "dd MMM yyyy", { locale: es })}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 mt-4 md:mt-0 flex-wrap">
                        <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleEdit(activity)}
                            className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(activity.id)}
                            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {activity.repo_url && (
                          <a 
                            href={activity.repo_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors border border-slate-800 font-medium whitespace-nowrap"
                          >
                            <Github className="w-4 h-4" />
                            <span>Repositorio</span>
                          </a>
                        )}

                        {activity.file_url ? (
                          <a 
                            href={activity.file_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg transition-colors border border-slate-700 hover:border-emerald-500/50 font-medium whitespace-nowrap"
                          >
                            <FileText className="w-4 h-4" />
                            <span>Ver Archivo</span>
                            <ExternalLink className="w-3.5 h-3.5 opacity-50 ml-1" />
                          </a>
                        ) : (
                          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-950 text-slate-500 rounded-lg border border-slate-800/50 cursor-default whitespace-nowrap">
                            <span>Sin archivo adjunto</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ActivityFormModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingActivity(undefined);
        }} 
        onSave={handleSave} 
        initialData={editingActivity}
      />
    </div>
  );
}
