import { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, RotateCcw, BrainCircuit } from 'lucide-react';
import { useActivities } from '../../hooks/useActivities';
import { cn } from '../../lib/utils';
import { Activity } from '../../domain/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function FocusMode({ isOpen, onClose }: Props) {
  const { activities, updateActivity } = useActivities();
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  
  // Track accumulated time
  const accumulatedSeconds = useRef(0);
  const lastTickTime = useRef<number | null>(null);

  const pendingActivities = activities.filter(a => !a.completed).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  useEffect(() => {
    if (pendingActivities.length > 0 && !selectedTaskId) {
      setSelectedTaskId(pendingActivities[0].id);
    }
  }, [pendingActivities, selectedTaskId]);

  useEffect(() => {
    let interval: ReturnType<typeof setTimeout> | null = null;

    if (isActive && timeLeft > 0) {
      lastTickTime.current = Date.now();
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
        
        // Track real time for focus mode
        if (mode === 'focus') {
          const now = Date.now();
          const delta = Math.round((now - (lastTickTime.current || now)) / 1000);
          accumulatedSeconds.current += delta;
          lastTickTime.current = now;
        }
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      saveAccumulatedTime(); // Save when pomodoro ends
      
      // Play a sound or notification here
      if (mode === 'focus') {
        setMode('break');
        setTimeLeft(5 * 60); // 5 min break
      } else {
        setMode('focus');
        setTimeLeft(25 * 60);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, mode]);

  const saveAccumulatedTime = async () => {
    if (selectedTaskId && accumulatedSeconds.current > 0) {
      const activity = activities.find(a => a.id === selectedTaskId);
      if (activity) {
        const currentTotal = activity.time_spent_seconds || 0;
        await updateActivity(selectedTaskId, {
          time_spent_seconds: currentTotal + accumulatedSeconds.current
        });
        accumulatedSeconds.current = 0; // Reset after saving
      }
    }
  };

  const handleClose = async () => {
    if (isActive) {
      setIsActive(false);
    }
    await saveAccumulatedTime();
    onClose();
  };

  if (!isOpen) return null;

  const toggleTimer = async () => {
    if (isActive) {
      // Pausing
      setIsActive(false);
      await saveAccumulatedTime();
    } else {
      // Starting
      setIsActive(true);
      lastTickTime.current = Date.now();
    }
  };
  
  const resetTimer = async () => {
    setIsActive(false);
    await saveAccumulatedTime();
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const setFocusMode = async () => {
    setIsActive(false);
    await saveAccumulatedTime();
    setMode('focus');
    setTimeLeft(25 * 60);
  };

  const setBreakMode = async () => {
    setIsActive(false);
    await saveAccumulatedTime();
    setMode('break');
    setTimeLeft(5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const selectedTask = activities.find(a => a.id === selectedTaskId);
  
  const getActionVerb = (activity?: Activity) => {
    if (!activity) return 'Enfocado';
    return (activity.type === 'Certamen' || activity.type === 'Test') 
      ? 'Estudiando para' 
      : 'Realizando';
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <button 
        onClick={handleClose}
        className="absolute top-8 right-8 p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-full transition-colors group"
      >
        <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </button>

      <div className="flex flex-col items-center max-w-2xl w-full">
        <div className="flex items-center gap-3 mb-12 text-center">
          <BrainCircuit className={cn("w-8 h-8", mode === 'focus' ? "text-rose-500" : "text-emerald-500")} />
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">
            {mode === 'focus' && selectedTask ? (
              <span className="font-light">{getActionVerb(selectedTask)} <strong className="font-bold">{selectedTask.name}</strong></span>
            ) : mode === 'focus' ? (
              'Modo Enfoque'
            ) : (
              'Descanso'
            )}
          </h1>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full shadow-2xl mb-12 relative overflow-hidden">
          {mode === 'focus' && (
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
          )}
          {mode === 'break' && (
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
          )}

          <div className="flex justify-center gap-4 mb-8 relative z-10">
            <button 
              onClick={setFocusMode}
              className={cn(
                "px-6 py-2 rounded-full font-medium transition-colors",
                mode === 'focus' ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : "text-slate-400 hover:text-slate-300"
              )}
            >
              Pomodoro
            </button>
            <button 
              onClick={setBreakMode}
              className={cn(
                "px-6 py-2 rounded-full font-medium transition-colors",
                mode === 'break' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "text-slate-400 hover:text-slate-300"
              )}
            >
              Descanso
            </button>
          </div>

          <div className="text-center relative z-10">
            <div className="text-9xl font-bold text-slate-100 tracking-tighter mb-12 tabular-nums">
              {formatTime(timeLeft)}
            </div>

            <div className="flex items-center justify-center gap-6">
              <button 
                onClick={resetTimer}
                className="p-4 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
              <button 
                onClick={toggleTimer}
                className={cn(
                  "px-10 py-5 rounded-full text-white font-bold text-xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-3",
                  mode === 'focus' ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20" : "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20"
                )}
              >
                {isActive ? <><Pause className="w-6 h-6" /> Pausar</> : <><Play className="w-6 h-6 fill-current" /> Comenzar</>}
              </button>
            </div>
          </div>
        </div>

        {mode === 'focus' && (
          <div className="w-full text-center">
            <label className="block text-slate-400 mb-3 font-medium uppercase tracking-widest text-sm">¿En qué estás trabajando?</label>
            <select 
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full max-w-md bg-slate-900 border border-slate-800 text-slate-200 text-lg rounded-xl px-6 py-4 focus:outline-none focus:border-rose-500/50 transition-colors appearance-none text-center cursor-pointer"
            >
              <option value="" disabled>Selecciona una tarea...</option>
              {pendingActivities.map(activity => (
                <option key={activity.id} value={activity.id}>
                  {activity.course} - {activity.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode === 'break' && (
          <div className="text-center">
            <p className="text-emerald-400 text-xl font-medium">¡Hora de descansar!</p>
            <p className="text-slate-400 mt-2">Estírate, toma agua y relaja los ojos.</p>
          </div>
        )}
      </div>
    </div>
  );
}
