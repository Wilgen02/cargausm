import { useMemo, useState } from 'react';
import { Activity } from '../../domain/types';
import { addDays, format, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { Activity as ActivityIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Props {
  activities: Activity[];
}

export function HeatmapWidget({ activities }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Generate 28 days (4 weeks) starting from today
  const days = useMemo(() => {
    const today = startOfToday();
    const arr = [];
    for (let i = 0; i < 28; i++) {
      arr.push(addDays(today, i));
    }
    return arr;
  }, []);

  const heatMapData = useMemo(() => {
    const data: Record<string, { count: number, critical: number }> = {};
    
    // Initialize all days
    days.forEach(day => {
      data[format(day, 'yyyy-MM-dd')] = { count: 0, critical: 0 };
    });

    activities.forEach(activity => {
      if (activity.completed) return; // Only count pending
      
      const dateKey = format(new Date(activity.date), 'yyyy-MM-dd');
      if (data[dateKey] !== undefined) {
        data[dateKey].count += 1;
        if (activity.priority === 'Crítica' || activity.type === 'Certamen') {
          data[dateKey].critical += 1;
        }
      }
    });

    return data;
  }, [activities, days]);

  const getColorClass = (count: number, critical: number) => {
    if (count === 0) return 'bg-slate-800/50 border-slate-800';
    
    // If there's a critical task or certamen, color it red
    if (critical > 0) {
      if (count === 1) return 'bg-rose-900/50 border-rose-900 text-rose-400';
      if (count === 2) return 'bg-rose-700/60 border-rose-700 text-rose-300';
      return 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20';
    }

    // Otherwise normal color (emerald/blue depending on load)
    if (count === 1) return 'bg-emerald-900/50 border-emerald-900 text-emerald-400';
    if (count === 2) return 'bg-emerald-700/60 border-emerald-700 text-emerald-300';
    return 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <ActivityIcon className="w-5 h-5 text-slate-400" />
          <h3 className="font-medium text-slate-200">Mapa de Carga</h3>
        </div>
        <div className="flex items-center gap-4">
          {/* Mini preview when collapsed */}
          {!isExpanded && (
            <div className="flex gap-1">
              {days.slice(0, 7).map(day => {
                const stat = heatMapData[format(day, 'yyyy-MM-dd')];
                return (
                  <div 
                    key={day.toISOString()} 
                    className={cn(
                      "w-2 h-4 rounded-[1px] border-y border-transparent",
                      getColorClass(stat.count, stat.critical)
                    )}
                  />
                );
              })}
            </div>
          )}
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-6 pt-2 border-t border-slate-800/50 animate-in slide-in-from-top-4 fade-in duration-200">
          <div className="grid grid-cols-7 gap-2">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
              <div key={day} className="text-center text-xs font-medium text-slate-500 mb-1">
                {day}
              </div>
            ))}
            
            {days.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const stat = heatMapData[dateStr];
              
              return (
                <div 
                  key={dateStr}
                  className="relative group aspect-square"
                >
                  <div 
                    className={cn(
                      "w-full h-full rounded-md border transition-all duration-300 flex items-center justify-center font-medium text-sm",
                      getColorClass(stat.count, stat.critical),
                      "hover:scale-110 cursor-default"
                    )}
                  >
                    {stat.count > 0 ? stat.count : ''}
                  </div>
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-800 text-slate-200 text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 border border-slate-700">
                    <span className="font-semibold">{format(day, "d 'de' MMMM", { locale: es })}:</span> {stat.count} evaluaciones
                    {stat.critical > 0 && ` (${stat.critical} críticas)`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-4 mt-5 text-xs text-slate-500">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-slate-800/50 border border-slate-800"></div> Libre</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-emerald-900/50 border border-emerald-900"></div> Ligero</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-rose-500 border border-rose-400"></div> Crítico</div>
          </div>
        </div>
      )}
    </div>
  );
}
