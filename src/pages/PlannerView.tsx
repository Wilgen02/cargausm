import { useState } from 'react';
import { useActivities } from '../hooks/useActivities';
import { TimeBlock, TimeBlockType } from '../domain/types';
import { Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 8); // 8 to 23

export function PlannerView() {
  const { timeBlocks, addTimeBlock, removeTimeBlock, isLoading } = useActivities();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-48 bg-slate-800 rounded-lg"></div>
        <div className="h-96 w-full bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  const getBlockColor = (type: TimeBlockType) => {
    switch (type) {
      case 'Estudio': return 'bg-blue-500/20 border-blue-500/50 text-blue-200';
      case 'Entrenamiento': return 'bg-amber-500/20 border-amber-500/50 text-amber-200';
      case 'Planes': return 'bg-purple-500/20 border-purple-500/50 text-purple-200';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Planificador Semanal</h2>
          <p className="text-slate-400 text-sm mt-1">Organiza tu tiempo por bloques (Time Blocking)</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Bloque
        </button>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        {/* Header Days */}
        <div className="grid grid-cols-8 border-b border-slate-800 bg-slate-950/50">
          <div className="p-3 text-center text-sm font-medium text-slate-500 border-r border-slate-800">Hora</div>
          {DAYS.map((day, i) => (
            <div key={i} className="p-3 text-center text-sm font-medium text-slate-300 border-r border-slate-800 last:border-0">
              {day}
            </div>
          ))}
        </div>

        {/* Scrollable Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
          {HOURS.map(hour => (
            <div key={hour} className="grid grid-cols-8 border-b border-slate-800/50 last:border-0 relative">
              <div className="p-3 text-center text-xs font-medium text-slate-500 border-r border-slate-800 relative z-10 bg-slate-900">
                {`${hour.toString().padStart(2, '0')}:00`}
              </div>
              
              {DAYS.map((_, dayIndex) => {
                // Adjust day index for Sunday (domain type says 0=Sunday, but we render Monday first)
                // Let's assume standard JS Date: 0=Sunday, 1=Monday...
                // But our UI DAYS is 0=Lunes...6=Domingo.
                // So our UI dayIndex 0 is Monday (1 in Date).
                const targetDay = dayIndex === 6 ? 0 : dayIndex + 1;
                
                const block = timeBlocks.find(b => b.dayOfWeek === targetDay && b.startHour === hour);

                return (
                  <div key={dayIndex} className="p-1 border-r border-slate-800/50 last:border-0 relative min-h-[60px]">
                    {block && (
                      <div 
                        className={cn(
                          "absolute left-1 right-1 top-1 rounded-lg border p-2 z-20 overflow-hidden flex flex-col group",
                          getBlockColor(block.type)
                        )}
                        style={{ height: `calc(${block.endHour - block.startHour} * 100% - 8px)` }}
                      >
                        <div className="text-xs font-semibold mb-1 truncate">{block.type}</div>
                        <div className="text-xs opacity-80 leading-tight line-clamp-3">{block.description}</div>
                        <button 
                          onClick={() => removeTimeBlock(block.id)}
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 hover:bg-black/20 rounded transition-all"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <TimeBlockModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={addTimeBlock} 
      />
    </div>
  );
}

function TimeBlockModal({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (b: Omit<TimeBlock, 'id'>) => void }) {
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(9);
  const [type, setType] = useState<TimeBlockType>('Estudio');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startHour >= endHour) return alert('La hora de fin debe ser mayor a la de inicio.');
    onSave({ dayOfWeek, startHour, endHour, type, description });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-xl font-semibold text-slate-100">Nuevo Bloque</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200"><X className="w-5 h-5" /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Día</label>
            <select value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500">
              <option value={1}>Lunes</option>
              <option value={2}>Martes</option>
              <option value={3}>Miércoles</option>
              <option value={4}>Jueves</option>
              <option value={5}>Viernes</option>
              <option value={6}>Sábado</option>
              <option value={0}>Domingo</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Inicio</label>
              <select value={startHour} onChange={(e) => setStartHour(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500">
                {HOURS.slice(0, -1).map(h => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Fin</label>
              <select value={endHour} onChange={(e) => setEndHour(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500">
                {HOURS.slice(1).map(h => <option key={h} value={h}>{h}:00</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Tipo</label>
            <select value={type} onChange={(e) => setType(e.target.value as TimeBlockType)} className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500">
              <option value="Estudio">Estudio</option>
              <option value="Entrenamiento">Entrenamiento</option>
              <option value="Planes">Planes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Descripción</label>
            <input required type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej: Repasar apuntes" className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500" />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium">Cancelar</button>
            <button type="submit" className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-lg shadow-emerald-500/20">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
