import { useState, useEffect } from 'react';
import { Calculator, AlertTriangle, CheckCircle, GraduationCap, Plus, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface Evaluation {
  id: string;
  name: string;
  weight: number; // 0 to 100
  grade: number | null; // 0 to 100
}

interface CourseSimulation {
  id: string;
  name: string;
  evaluations: Evaluation[];
}

const PASSING_GRADE = 55;

export function GradesView() {
  const [courses, setCourses] = useState<CourseSimulation[]>(() => {
    const saved = localStorage.getItem('usm_grades_sandbox');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('usm_grades_sandbox', JSON.stringify(courses));
  }, [courses]);

  const addCourse = () => {
    const name = prompt("Nombre del ramo:");
    if (name) {
      setCourses([...courses, { id: crypto.randomUUID(), name, evaluations: [] }]);
    }
  };

  const removeCourse = (id: string) => {
    if (confirm("¿Eliminar este ramo del simulador?")) {
      setCourses(courses.filter(c => c.id !== id));
    }
  };

  const addEvaluation = (courseId: string) => {
    const name = prompt("Nombre de la evaluación (ej: Certamen 1, Tarea):");
    if (!name) return;

    setCourses(courses.map(c => {
      if (c.id === courseId) {
        return {
          ...c,
          evaluations: [...c.evaluations, { id: crypto.randomUUID(), name, weight: 0, grade: null }]
        };
      }
      return c;
    }));
  };

  const updateEvaluation = (courseId: string, evalId: string, updates: Partial<Evaluation>) => {
    setCourses(courses.map(c => {
      if (c.id === courseId) {
        return {
          ...c,
          evaluations: c.evaluations.map(e => e.id === evalId ? { ...e, ...updates } : e)
        };
      }
      return c;
    }));
  };

  const removeEvaluation = (courseId: string, evalId: string) => {
    setCourses(courses.map(c => {
      if (c.id === courseId) {
        return {
          ...c,
          evaluations: c.evaluations.filter(e => e.id !== evalId)
        };
      }
      return c;
    }));
  };

  if (courses.length === 0) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Simulador de Notas Sandbox</h2>
            <p className="text-slate-400 text-sm mt-1">Simula escenarios para todos tus ramos independientemente de tus tareas.</p>
          </div>
          <button
            onClick={addCourse}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            Añadir Ramo
          </button>
        </div>
        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-center justify-center text-center p-6">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
            <Calculator className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-slate-300 font-medium text-lg">Tu Sandbox está vacío</h3>
          <p className="text-slate-500 max-w-sm mt-2">
            Añade un ramo para empezar a agregar certámenes y tareas hipotéticas.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] pb-8">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Simulador de Notas Sandbox</h2>
          <p className="text-slate-400 text-sm mt-1">Configura las evaluaciones de cada ramo y prueba diferentes escenarios.</p>
        </div>
        <button
          onClick={addCourse}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Añadir Ramo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {courses.map(course => {
          let totalWeightGraded = 0;
          let totalWeightPlanned = 0;
          let weightedSum = 0;

          course.evaluations.forEach(ev => {
            const w = ev.weight || 0;
            totalWeightPlanned += w;
            if (ev.grade !== null) {
              totalWeightGraded += w;
              weightedSum += ev.grade * (w / 100);
            }
          });

          const currentAverage = totalWeightGraded > 0 ? (weightedSum / totalWeightGraded) * 100 : 0;

          let requiredGrade = null;
          const remainingWeight = 100 - totalWeightGraded;

          if (remainingWeight > 0 && totalWeightGraded < 100) {
            const requiredSum = PASSING_GRADE - weightedSum;
            requiredGrade = Math.max(0, requiredSum / (remainingWeight / 100));
          }

          const isAtRisk = totalWeightGraded > 0 && currentAverage < 60;
          const isOver100 = totalWeightPlanned > 100;

          return (
            <div
              key={course.id}
              className={cn(
                "bg-slate-900 border rounded-2xl overflow-hidden shadow-sm transition-all relative flex flex-col",
                isAtRisk ? "border-rose-900/50" : "border-slate-800"
              )}
            >
              <div className="p-6 border-b border-slate-800/50 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                    <GraduationCap className={cn("w-5 h-5", isAtRisk ? "text-rose-400" : "text-emerald-400")} />
                    {course.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm">
                    <span className="text-slate-400">Planificado: <span className={cn("font-medium", isOver100 ? "text-rose-400" : "text-slate-300")}>{totalWeightPlanned}%</span></span>
                    <span className="text-slate-400">Evaluado: <span className="text-slate-300 font-medium">{totalWeightGraded}%</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className={cn(
                    "px-4 py-2 rounded-xl text-center border mr-2",
                    isAtRisk ? "bg-rose-950/30 border-rose-900/50" : "bg-slate-800/50 border-slate-700"
                  )}>
                    <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">Promedio Parcial</div>
                    <div className={cn(
                      "text-2xl font-bold tabular-nums leading-none",
                      isAtRisk ? "text-rose-400" : "text-emerald-400"
                    )}>
                      {totalWeightGraded > 0 ? currentAverage.toFixed(1) : '--'}
                    </div>
                  </div>
                  <button onClick={() => removeCourse(course.id)} className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col bg-slate-950/30">
                <div className="flex-1 space-y-3 mb-6">
                  {course.evaluations.map(ev => (
                    <div key={ev.id} className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3">
                      <div className="flex-1 min-w-[120px]">
                        <input
                          type="text"
                          value={ev.name}
                          onChange={(e) => updateEvaluation(course.id, ev.id, { name: e.target.value })}
                          className="w-full bg-transparent border-none focus:outline-none text-slate-200 text-sm font-medium"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg overflow-hidden w-24">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={ev.weight || ''}
                            onChange={(e) => updateEvaluation(course.id, ev.id, { weight: Number(e.target.value) })}
                            placeholder="Peso"
                            className="w-full bg-transparent border-none focus:outline-none text-slate-200 text-sm px-3 py-1.5 tabular-nums text-right"
                          />
                          <span className="text-slate-500 text-sm pr-3">%</span>
                        </div>

                        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg overflow-hidden w-24">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={ev.grade !== null ? ev.grade : ''}
                            onChange={(e) => updateEvaluation(course.id, ev.id, { grade: e.target.value ? Number(e.target.value) : null })}
                            placeholder="Nota"
                            className={cn(
                              "w-full bg-transparent border-none focus:outline-none text-sm px-3 py-1.5 tabular-nums text-right font-medium",
                              ev.grade !== null && ev.grade < PASSING_GRADE ? "text-rose-400" : "text-emerald-400"
                            )}
                          />
                        </div>

                        <button
                          onClick={() => removeEvaluation(course.id, ev.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => addEvaluation(course.id)}
                    className="w-full py-3 flex items-center justify-center gap-2 border border-dashed border-slate-700 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/5 rounded-xl transition-colors text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Añadir Evaluación
                  </button>
                </div>

                {isOver100 && (
                  <p className="text-xs text-rose-400 mb-4 bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Advertencia: La ponderación total supera el 100%.
                  </p>
                )}

                {totalWeightGraded > 0 && totalWeightGraded < 100 && remainingWeight > 0 && (
                  <div className={cn(
                    "flex items-start gap-3 p-4 rounded-xl border mt-auto",
                    requiredGrade && requiredGrade > 100
                      ? "bg-rose-950/30 border-rose-900/30 text-rose-400"
                      : requiredGrade && requiredGrade > 70
                        ? "bg-amber-950/30 border-amber-900/30 text-amber-400"
                        : "bg-emerald-950/30 border-emerald-900/30 text-emerald-400"
                  )}>
                    {requiredGrade && requiredGrade > 80 ? (
                      <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Calculator className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium">Proyección para Aprobar</p>
                      <p className="text-sm opacity-90 mt-1">
                        Necesitas un <strong className="text-base">{requiredGrade?.toFixed(1)}</strong> promedio en el {remainingWeight}% restante para llegar a {PASSING_GRADE}.
                      </p>
                      {requiredGrade && requiredGrade > 100 && (
                        <p className="text-xs mt-2 text-rose-300 font-medium bg-rose-950/50 inline-block px-2 py-1 rounded border border-rose-900/50">
                          Matemáticamente inalcanzable sin modificar notas anteriores.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {totalWeightGraded >= 100 && !isOver100 && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/30 text-emerald-400 mt-auto">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">Ramo 100% evaluado. Tu nota final simulada es {currentAverage.toFixed(1)}.</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w-w.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
