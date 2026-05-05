import { useEffect, useState } from 'react';
import { Activity } from '../../domain/types';
import { differenceInDays, differenceInHours, differenceInMinutes, parseISO } from 'date-fns';
import { Clock, AlertCircle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Props {
  activities: Activity[];
  isLoading: boolean;
}

function EventCard({ event, now }: { event: Activity, now: Date }) {
  const targetDate = parseISO(event.date);
  const days = differenceInDays(targetDate, now);
  const hours = differenceInHours(targetDate, now) % 24;
  const minutes = differenceInMinutes(targetDate, now) % 60;

  const isCritical = days <= 3 || event.priority === 'Crítica';

  return (
    <div className={cn(
      "border rounded-xl p-6 shadow-lg relative overflow-hidden transition-all hover:scale-[1.02]",
      isCritical 
        ? "bg-rose-950/30 border-rose-900/50" 
        : "bg-slate-900 border-slate-800"
    )}>
      {isCritical && (
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
      )}
      
      <div className="flex items-center gap-2 mb-6">
        <Clock className={cn("w-5 h-5", isCritical ? "text-rose-400" : "text-emerald-400")} />
        <h3 className="font-semibold text-slate-200">Próximo: {event.type}</h3>
      </div>

      <div className="mb-6">
        <div className="text-2xl font-bold text-white mb-1">{event.course}</div>
        <div className="text-slate-400 text-sm">{event.name}</div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-950/50 rounded-lg p-3 text-center border border-slate-800/50">
          <div className={cn("text-3xl font-bold", isCritical ? "text-rose-400" : "text-slate-100")}>{days}</div>
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">Días</div>
        </div>
        <div className="bg-slate-950/50 rounded-lg p-3 text-center border border-slate-800/50">
          <div className={cn("text-3xl font-bold", isCritical ? "text-rose-400" : "text-slate-100")}>{hours}</div>
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">Horas</div>
        </div>
        <div className="bg-slate-950/50 rounded-lg p-3 text-center border border-slate-800/50">
          <div className={cn("text-3xl font-bold", isCritical ? "text-rose-400" : "text-slate-100")}>{minutes}</div>
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">Mins</div>
        </div>
      </div>
    </div>
  );
}

export function CountdownWidget({ activities, isLoading }: Props) {
  const [now, setNow] = useState(new Date());
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000); // update every minute
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm animate-pulse h-48">
        <div className="h-6 w-1/2 bg-slate-800 rounded mb-4"></div>
        <div className="h-12 w-3/4 bg-slate-800 rounded"></div>
      </div>
    );
  }

  const upcomingEvents = activities
    .filter(a => !a.completed && (a.type === 'Certamen' || a.priority === 'Crítica') && new Date(a.date) > now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const nextEvent = upcomingEvents[0];

  if (!nextEvent) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center h-full min-h-[200px]">
        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-3">
          <AlertCircle className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-slate-300 font-medium">Sin Evaluaciones</h3>
        <p className="text-slate-500 text-sm mt-1">No tienes certámenes ni tareas críticas próximas.</p>
      </div>
    );
  }

  return (
    <>
      <div className="cursor-pointer" onClick={() => setIsExpanded(true)}>
        <EventCard event={nextEvent} now={now} />
        {upcomingEvents.length > 1 && (
          <p className="text-xs text-slate-500 text-center mt-3 hover:text-emerald-400 transition-colors">
            Ver todas ({upcomingEvents.length})
          </p>
        )}
      </div>

      {isExpanded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 md:p-8 overflow-y-auto">
          <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur-sm">
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-rose-400 to-amber-400 bg-clip-text text-transparent">Eventos Críticos y Certámenes</h2>
                <p className="text-sm text-slate-400 mt-1">Tienes {upcomingEvents.length} evaluaciones importantes próximas</p>
              </div>
              <button 
                onClick={() => setIsExpanded(false)}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {upcomingEvents.map(event => (
                  <EventCard key={event.id} event={event} now={now} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
