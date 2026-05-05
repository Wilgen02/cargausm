import { useState, useEffect } from 'react';
import { Activity, ActivityType, Priority } from '../../domain/types';
import { X } from 'lucide-react';
import { useCourses } from '../../hooks/useCourses';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Activity;
}

export function ActivityFormModal({ isOpen, onClose, onSave, initialData }: Props) {
  const { courses } = useCourses();
  const [name, setName] = useState('');
  const [course, setCourse] = useState('General');
  const [type, setType] = useState<ActivityType>('Tarea');
  const [date, setDate] = useState('');
  const [priority, setPriority] = useState<Priority>('Media');
  const [weight, setWeight] = useState<number>(0);
  const [repoUrl, setRepoUrl] = useState('');
  const [grade, setGrade] = useState<number | ''>('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCourse(initialData.course);
      setType(initialData.type);
      setDate(initialData.date.slice(0, 16));
      setPriority(initialData.priority);
      setWeight(initialData.weight || 0);
      setRepoUrl(initialData.repo_url || '');
      setGrade(initialData.grade ?? '');
    } else {
      setName('');
      setCourse('');
      setType('Tarea');
      setDate('');
      setPriority('Media');
      setWeight(0);
      setRepoUrl('');
      setGrade('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      course,
      type,
      date: new Date(date).toISOString(),
      priority,
      weight,
      repo_url: repoUrl || undefined,
      grade: grade !== '' ? Number(grade) : undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-xl font-semibold text-slate-100">
            {initialData ? 'Editar Actividad' : 'Nueva Actividad'}
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Nombre</label>
            <input 
              required
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Control de lectura 1"
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Ramo</label>
              <select 
                required
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="General">General / Sin Ramo</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Ponderación (%)</label>
              <input 
                type="number" 
                min="0"
                max="100"
                value={weight || ''}
                onChange={(e) => setWeight(Number(e.target.value))}
                placeholder="Opcional"
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Tipo</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as ActivityType)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="Certamen">Certamen</option>
                <option value="Tarea">Tarea</option>
                <option value="Test">Test</option>
                <option value="Laboratorio">Laboratorio</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Prioridad</label>
              <select 
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
              >
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Crítica">Crítica</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Fecha y Hora</label>
            <input 
              required
              type="datetime-local" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Link del Repositorio (Opcional)</label>
            <input 
              type="url" 
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="Ej: https://github.com/..."
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {initialData?.completed && (
            <div>
              <label className="block text-sm font-medium text-emerald-400 mb-1.5">Nota Obtenida (0 - 100)</label>
              <input 
                type="number" 
                min="0"
                max="100"
                value={grade}
                onChange={(e) => setGrade(e.target.value ? Number(e.target.value) : '')}
                placeholder="Ej: 85"
                className="w-full bg-slate-950 border border-emerald-500/50 text-emerald-100 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          )}

          <div className="pt-4 flex gap-3 sticky bottom-0 bg-slate-900 pb-2">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors font-medium shadow-lg shadow-emerald-500/20"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
