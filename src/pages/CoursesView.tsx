import { useState } from 'react';
import { useCourses } from '../hooks/useCourses';
import { Book, Plus, Trash2, Library } from 'lucide-react';
import { cn } from '../lib/utils';

const COLORS = [
  'bg-slate-800',
  'bg-rose-500/20',
  'bg-emerald-500/20',
  'bg-blue-500/20',
  'bg-purple-500/20',
  'bg-amber-500/20',
  'bg-cyan-500/20',
];

export function CoursesView() {
  const { courses, addCourse, removeCourse, isLoading } = useCourses();
  const [newCourseName, setNewCourseName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    await addCourse(newCourseName.trim(), selectedColor);
    setNewCourseName('');
    setSelectedColor(COLORS[0]);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este ramo?')) {
      await removeCourse(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <Library className="w-8 h-8 text-slate-700" />
          <p className="text-slate-500">Cargando ramos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-100 flex items-center gap-3">
          <Library className="w-6 h-6 text-emerald-500" /> Mis Ramos
        </h2>
        <p className="text-slate-400 mt-1">
          Registra tus ramos para seleccionarlos fácilmente al crear tareas o certámenes.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-lg font-medium text-slate-200 mb-4">Agregar Nuevo Ramo</h3>
        <form onSubmit={handleAddCourse} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Nombre del Ramo</label>
            <input
              type="text"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              placeholder="Ej: Matemáticas Avanzadas"
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>
          
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Color</label>
            <div className="flex items-center gap-2 h-[46px] px-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 transition-transform",
                    color,
                    selectedColor === color ? "border-slate-300 scale-110" : "border-transparent hover:scale-105"
                  )}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!newCourseName.trim()}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" /> Agregar
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {courses.map((course) => (
          <div 
            key={course.id} 
            className={cn(
              "p-5 rounded-2xl border border-slate-800/50 flex flex-col justify-between group",
              course.color || 'bg-slate-800'
            )}
          >
            <div className="flex justify-between items-start mb-4">
              <Book className="w-6 h-6 text-slate-300" />
              <button
                onClick={() => handleDelete(course.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-900/50 rounded-md transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h4 className="text-lg font-semibold text-slate-100">{course.name}</h4>
          </div>
        ))}

        {courses.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-800 rounded-2xl">
            <Book className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">Aún no has registrado ningún ramo.</p>
          </div>
        )}
      </div>
    </div>
  );
}
