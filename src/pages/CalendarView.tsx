import { useState } from 'react';
import { useActivities } from '../hooks/useActivities';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { ActivityType } from '../domain/types';

export function CalendarView() {
  const { activities, isLoading } = useActivities();
  const [currentDate, setCurrentDate] = useState(new Date());

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-48 bg-slate-800 rounded-lg"></div>
        <div className="h-[600px] w-full bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const getTypeColor = (type: ActivityType) => {
    switch (type) {
      case 'Certamen': return 'bg-purple-500/20 text-purple-300 border border-purple-500/30';
      case 'Tarea': return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
      case 'Test': return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30';
      case 'Laboratorio': return 'bg-orange-500/20 text-orange-300 border border-orange-500/30';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 capitalize">
            {format(currentDate, dateFormat, { locale: es })}
          </h2>
          <p className="text-slate-400 text-sm mt-1">Vista Mensual de Evaluaciones</p>
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={nextMonth} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        {/* Header Days */}
        <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-950/50">
          {weekDays.map((day, i) => (
            <div key={i} className="p-3 text-center text-sm font-medium text-slate-400 border-r border-slate-800 last:border-0">
              {day}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 grid grid-cols-7 auto-rows-fr">
          {days.map((day, i) => {
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());
            
            // Get activities for this day
            const dayActivities = activities.filter(a => !a.completed && isSameDay(new Date(a.date), day));

            return (
              <div 
                key={day.toString()} 
                className={cn(
                  "border-r border-b border-slate-800/50 p-2 overflow-hidden hover:bg-slate-800/20 transition-colors",
                  !isCurrentMonth && "bg-slate-950/50 opacity-50",
                  (i + 1) % 7 === 0 && "border-r-0"
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={cn(
                    "w-7 h-7 flex items-center justify-center rounded-full text-sm",
                    isToday ? "bg-emerald-500 text-white font-bold" : "text-slate-300 font-medium"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                
                <div className="space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar pr-1">
                  {dayActivities.map(activity => (
                    <div 
                      key={activity.id} 
                      className={cn("text-xs px-2 py-1 rounded truncate", getTypeColor(activity.type))}
                      title={`${activity.type}: ${activity.name}`}
                    >
                      {activity.course}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
