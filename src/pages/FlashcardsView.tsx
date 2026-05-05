import { useState, useEffect, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { Flashcard } from '../domain/types';
import { Folder, FolderPlus, FileText, ChevronRight, ArrowLeft, Plus, Trash2, Layers, RotateCw } from 'lucide-react';
import { cn } from '../lib/utils';

export function FlashcardsView() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const [folders, setFolders] = useState<string[]>(() => {
    const saved = localStorage.getItem('usm_flashcard_folders');
    return saved ? JSON.parse(saved) : ['General'];
  });

  const [currentPath, setCurrentPath] = useState<string>(''); // '' means root
  const [studyMode, setStudyMode] = useState<Flashcard[] | null>(null);
  const [studyIndex, setStudyIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reinforcementQueue, setReinforcementQueue] = useState<Flashcard[]>([]);
  const [sessionStats, setSessionStats] = useState({ malas: 0, medias: 0, buenas: 0 });

  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  useEffect(() => {
    loadFlashcards();
  }, []);

  useEffect(() => {
    localStorage.setItem('usm_flashcard_folders', JSON.stringify(folders));
  }, [folders]);

  const loadFlashcards = async () => {
    try {
      const data = await storageService.getFlashcards();
      setFlashcards(data);
    } catch (error) {
      console.error(error);
    }
  };

  const createFolder = () => {
    const name = prompt("Nombre de la nueva carpeta:");
    if (!name) return;

    const newPath = currentPath ? `${currentPath}/${name}` : name;
    if (!folders.includes(newPath)) {
      setFolders([...folders, newPath]);
    }
  };

  const createCard = async () => {
    if (!newFront.trim() || !newBack.trim()) return;

    try {
      const card = await storageService.addFlashcard({
        folder_path: currentPath || 'General',
        front: newFront,
        back: newBack
      });
      setFlashcards([...flashcards, card]);
      setNewFront('');
      setNewBack('');
      setIsCreatingCard(false);
    } catch (error) {
      console.error("Error creating flashcard", error);
      alert("Error al crear la tarjeta");
    }
  };

  const deleteCard = async (id: string) => {
    if (!confirm("¿Eliminar esta tarjeta?")) return;
    try {
      await storageService.deleteFlashcard(id);
      setFlashcards(flashcards.filter(f => f.id !== id));
    } catch (error) {
      console.error("Error deleting flashcard", error);
    }
  };

  const startStudy = (cards: Flashcard[]) => {
    if (cards.length === 0) return;
    // Shuffle cards
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setStudyMode(shuffled);
    setStudyIndex(0);
    setIsFlipped(false);
    setReinforcementQueue([]);
    setSessionStats({ malas: 0, medias: 0, buenas: 0 });
  };

  const evaluateCard = async (dificultad: 'critica' | 'media' | 'perfecta') => {
    if (!studyMode) return;
    const card = studyMode[studyIndex];

    // Calcular nuevos valores
    const fallos = dificultad === 'critica' ? (card.fallos_consecutivos || 0) + 1 : 0;

    // Actualizar estadísticas de la sesión
    setSessionStats(prev => ({
      ...prev,
      malas: prev.malas + (dificultad === 'critica' ? 1 : 0),
      medias: prev.medias + (dificultad === 'media' ? 1 : 0),
      buenas: prev.buenas + (dificultad === 'perfecta' ? 1 : 0),
    }));

    try {
      // Guardar en BD asíncronamente (no bloqueamos la UI)
      storageService.updateFlashcard(card.id, {
        dificultad,
        fallos_consecutivos: fallos,
        ultima_revision: new Date().toISOString()
      });

      // Actualizar estado local para el indicador visual
      setFlashcards(prev => prev.map(f => f.id === card.id ? { ...f, dificultad, fallos_consecutivos: fallos } : f));
    } catch (e) {
      console.error(e);
    }

    // Lógica de Ronda de Refuerzo
    const newQueue = [...reinforcementQueue];
    if (dificultad === 'critica') {
      newQueue.push(card, card, card); // 3 veces
    } else if (dificultad === 'media') {
      newQueue.push(card); // 1 vez
    }
    setReinforcementQueue(newQueue);

    // Siguiente paso
    if (studyIndex < studyMode.length - 1) {
      setStudyIndex(studyIndex + 1);
      setIsFlipped(false);
    } else {
      // Fin de la ronda actual. ¿Hay refuerzo?
      if (newQueue.length > 0) {
        const shuffledQueue = [...newQueue].sort(() => Math.random() - 0.5);
        setStudyMode(shuffledQueue);
        setStudyIndex(0);
        setIsFlipped(false);
        setReinforcementQueue([]); // Limpiar cola para la nueva ronda
      } else {
        setStudyMode(null); // Fin total
      }
    }
  };

  // Derive immediate subfolders and current cards
  const currentItems = useMemo(() => {
    const currentSubfolders = new Set<string>();

    folders.forEach(f => {
      if (currentPath === '') {
        // Root level folders
        if (!f.includes('/')) currentSubfolders.add(f);
      } else {
        // Subfolders of currentPath
        if (f.startsWith(currentPath + '/') && f !== currentPath) {
          const remainder = f.substring(currentPath.length + 1);
          if (!remainder.includes('/')) currentSubfolders.add(remainder);
        }
      }
    });

    const cardsInFolder = flashcards.filter(f => f.folder_path === (currentPath || 'General'));

    return {
      subfolders: Array.from(currentSubfolders),
      cards: cardsInFolder
    };
  }, [folders, flashcards, currentPath]);

  // Handle Study Mode UI
  if (studyMode) {
    const card = studyMode[studyIndex];

    const totalRespuestas = sessionStats.malas + sessionStats.medias + sessionStats.buenas;
    const porcentaje = totalRespuestas > 0 ? Math.round((sessionStats.buenas / totalRespuestas) * 100) : 0;

    return (
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Modo Estudio</h2>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-slate-400 text-sm">Tarjeta {studyIndex + 1} de {studyMode.length}</p>

              {/* Session Stats */}
              <div className="flex items-center gap-3 text-xs font-medium px-3 py-1 bg-slate-900 border border-slate-800 rounded-full">
                <span className="text-rose-400">Mal: {sessionStats.malas}</span>
                <span className="text-amber-400">Medio: {sessionStats.medias}</span>
                <span className="text-emerald-400">Bien: {sessionStats.buenas}</span>
                <span className="text-slate-500 border-l border-slate-700 pl-3">Acierto: {porcentaje}%</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setStudyMode(null)}
            className="text-slate-400 hover:text-slate-200 flex items-center gap-2"
          >
            <X className="w-5 h-5" /> Salir
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div
            className="relative w-full max-w-2xl h-96 cursor-pointer perspective-1000 group"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <div className={cn(
              "w-full h-full transition-all duration-500 preserve-3d absolute inset-0",
              isFlipped ? "rotate-y-180" : ""
            )}>
              {/* Front */}
              <div className="absolute inset-0 backface-hidden bg-slate-900 border border-slate-800 rounded-3xl p-10 flex items-center justify-center text-center shadow-2xl">
                <div>
                  <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-slate-500">Pregunta</span>
                  <h3 className="text-3xl font-medium text-slate-100 leading-snug">{card.front}</h3>
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-emerald-900/20 border border-emerald-500/30 rounded-3xl p-10 flex items-center justify-center text-center shadow-2xl">
                <div>
                  <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-emerald-500/50">Respuesta</span>
                  <h3 className="text-2xl text-emerald-100 leading-relaxed">{card.back}</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-6 w-full max-w-2xl">
            {isFlipped ? (
              <div className="flex items-center justify-center gap-4 w-full animate-in slide-in-from-bottom-4 fade-in">
                <button
                  onClick={(e) => { e.stopPropagation(); evaluateCard('critica'); }}
                  className="flex-1 py-4 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl font-medium transition-colors"
                >
                  Mal (De nuevo)
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); evaluateCard('media'); }}
                  className="flex-1 py-4 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl font-medium transition-colors"
                >
                  Más o menos
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); evaluateCard('perfecta'); }}
                  className="flex-1 py-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl font-medium transition-colors"
                >
                  Bien (Perfecta)
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 animate-in fade-in">
                <button
                  onClick={(e) => { e.stopPropagation(); setIsFlipped(true); }}
                  className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl transition-colors shadow-lg flex items-center gap-3"
                >
                  <RotateCw className="w-5 h-5" /> Mostrar Respuesta
                </button>
              </div>
            )}

            {reinforcementQueue.length > 0 && (
              <p className="text-xs text-slate-500">Cartas a reforzar al final de la ronda: {reinforcementQueue.length}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const navigateUp = () => {
    if (!currentPath) return;
    const parts = currentPath.split('/');
    parts.pop();
    setCurrentPath(parts.join('/'));
  };

  const navigateTo = (folder: string) => {
    setCurrentPath(currentPath ? `${currentPath}/${folder}` : folder);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] pb-8">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Flashcards</h2>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-400">
            <button onClick={() => setCurrentPath('')} className="hover:text-emerald-400 transition-colors">Raíz</button>
            {currentPath && currentPath.split('/').map((part, i, arr) => (
              <span key={i} className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4" />
                <button
                  onClick={() => setCurrentPath(arr.slice(0, i + 1).join('/'))}
                  className="hover:text-emerald-400 transition-colors"
                >
                  {part}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={createFolder}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg font-medium transition-colors border border-slate-700"
          >
            <FolderPlus className="w-4 h-4" />
            <span className="inline">Carpeta</span>
          </button>
          <button
            onClick={() => setIsCreatingCard(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            <span className="inline">Tarjeta</span>
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-sm overflow-hidden flex-1 flex flex-col">
        <div className="p-4 border-b border-slate-800/50 flex justify-between items-center bg-slate-950/30">
          <div className="flex items-center gap-3">
            {currentPath && (
              <button onClick={navigateUp} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h3 className="font-medium text-slate-200">
              {currentPath ? currentPath.split('/').pop() : 'Directorio Principal'}
            </h3>
          </div>

          <button
            onClick={() => startStudy(currentItems.cards)}
            disabled={currentItems.cards.length === 0}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
              currentItems.cards.length > 0 ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20" : "bg-slate-800 text-slate-500 cursor-not-allowed"
            )}
          >
            <Layers className="w-4 h-4" />
            Estudiar Mazo ({currentItems.cards.length})
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Render Folders */}
          {currentItems.subfolders.map(folder => (
            <button
              key={folder}
              onClick={() => navigateTo(folder)}
              className="flex items-center gap-3 p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-emerald-500/30 rounded-xl transition-all text-left group"
            >
              <Folder className="w-8 h-8 text-emerald-400 group-hover:scale-110 transition-transform" />
              <div>
                <h4 className="font-medium text-slate-200">{folder}</h4>
              </div>
            </button>
          ))}

          {/* Render Cards */}
          {currentItems.cards.map(card => (
            <div
              key={card.id}
              className={cn(
                "group relative bg-slate-950 border rounded-xl p-5 hover:border-slate-700 transition-colors flex flex-col h-40",
                card.dificultad === 'critica' ? "border-rose-900/50" : "border-slate-800"
              )}
            >
              {card.dificultad === 'critica' && (
                <div className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full translate-x-1/2 -translate-y-1/2 shadow-[0_0_10px_rgba(244,63,94,0.5)]"></div>
              )}
              <div className="flex items-start justify-between mb-2">
                <FileText className="w-5 h-5 text-slate-500" />
                <button
                  onClick={() => deleteCard(card.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-300 font-medium text-sm line-clamp-3">{card.front}</p>
              <div className="mt-auto pt-4 border-t border-slate-800/50">
                <p className="text-slate-500 text-xs truncate">Respuesta oculta</p>
              </div>
            </div>
          ))}

          {currentItems.subfolders.length === 0 && currentItems.cards.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500">
              <Folder className="w-12 h-12 text-slate-800 mb-3" />
              <p>Carpeta vacía</p>
            </div>
          )}
        </div>
      </div>

      {isCreatingCard && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
              <h3 className="text-lg font-semibold text-slate-100">Nueva Tarjeta (Mazo: {currentPath || 'General'})</h3>
              <button onClick={() => setIsCreatingCard(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1.5">Frente (Pregunta)</label>
                <textarea
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  className="w-full h-24 bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  placeholder="Ej: ¿Qué protocolo se encarga de resolver IPs a MACs?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1.5">Reverso (Respuesta)</label>
                <textarea
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  className="w-full h-24 bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  placeholder="Ej: El protocolo ARP."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsCreatingCard(false)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={createCard}
                disabled={!newFront.trim() || !newBack.trim()}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Guardar Tarjeta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
  );
}
