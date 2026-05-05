import { Activity } from '../../domain/types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Edit2, Trash2, Calendar, CheckCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Props {
  activities: Activity[];
  onEdit: (activity: Activity) => void;
  onDelete: (id: string) => void;
  onDeliverRequest?: (activity: Activity) => void;
}

export function ActivityList({ activities, onEdit, onDelete, onDeliverRequest }: Props) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-900/50 rounded-xl border border-slate-800/50 border-dashed">
        <p className="text-slate-400">No se encontraron actividades.</p>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Crítica': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Media': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Baja': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Certamen': return 'text-purple-400';
      case 'Tarea': return 'text-blue-400';
      case 'Control': return 'text-cyan-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div 
          key={activity.id} 
          className="group bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all hover:shadow-lg flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <span className={cn("text-xs font-medium uppercase tracking-wider", getTypeColor(activity.type))}>
                {activity.type}
              </span>
              <span className={cn("text-xs px-2 py-0.5 rounded-full border", getPriorityColor(activity.priority))}>
                {activity.priority}
              </span>
            </div>
            <h4 className="text-slate-100 font-medium truncate">{activity.name}</h4>
            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
              <span className="truncate">{activity.course}</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {format(parseISO(activity.date), "dd MMM, HH:mm", { locale: es })}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
            {!activity.completed && (
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log("Entregar click for:", activity.id);
                  if (onDeliverRequest) onDeliverRequest(activity);
                }}
                className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 font-medium text-sm"
                title="Entregar"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Entregar</span>
              </button>
            )}
            <button 
              onClick={() => onEdit(activity)}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors"
              title="Editar"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onDelete(activity.id)}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
