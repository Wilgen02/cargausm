import { useState } from 'react';
import { BookOpen, Calendar, LayoutDashboard, Plus, Settings, Calculator, BrainCircuit, Layers, Menu, X, LogOut, Library } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { ActivityFormModal } from '../Dashboard/ActivityFormModal';
import { FocusMode } from './FocusMode';
import { useActivities } from '../../hooks/useActivities';
import { Activity } from '../../domain/types';
import { useAuth } from '../../hooks/useAuth';

export function DashboardLayout() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { addActivity } = useActivities();
  const { signOut, user } = useAuth();

  const handleSave = async (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => {
    await addActivity(activity);
    setIsModalOpen(false);
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-50 w-72 md:w-64 border-r border-slate-800 bg-slate-900/95 md:bg-slate-900/50 flex flex-col transition-transform duration-300 ease-in-out",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            Carga USM
          </h1>
          <button 
            className="md:hidden p-2 text-slate-400 hover:text-slate-200"
            onClick={closeMobileMenu}
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <NavLink 
            to="/" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </NavLink>
          <NavLink 
            to="/planificador" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Calendar className="w-5 h-5" />
            Planificador
          </NavLink>
          <NavLink 
            to="/calendario" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Calendar className="w-5 h-5" />
            Calendario
          </NavLink>
          <NavLink 
            to="/archivo" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <BookOpen className="w-5 h-5" />
            Archivo / Entregados
          </NavLink>
          <NavLink 
            to="/calificaciones" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Calculator className="w-5 h-5" />
            Simulador de Notas
          </NavLink>
          <NavLink 
            to="/flashcards" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Layers className="w-5 h-5" />
            Flashcards
          </NavLink>
          <NavLink 
            to="/ramos" 
            onClick={closeMobileMenu}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors",
              isActive ? "bg-slate-800/50 text-emerald-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <Library className="w-5 h-5" />
            Ramos
          </NavLink>

          <div className="pt-4 mt-4 border-t border-slate-800">
            <button 
              onClick={() => {
                setIsFocusModeOpen(true);
                closeMobileMenu();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors font-medium text-left"
            >
              <BrainCircuit className="w-5 h-5" />
              Modo Enfoque
            </button>
            <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-colors font-medium mt-2">
              <Settings className="w-5 h-5" />
              Configuración
            </a>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium">U</div>
              <div className="text-sm truncate pr-2">
                <p className="font-medium truncate">{user?.email || 'Estudiante'}</p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors flex-shrink-0"
              title="Cerrar Sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-200"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold md:hidden">Carga USM</h2>
          </div>
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <button 
              onClick={() => setIsFocusModeOpen(true)}
              className="md:hidden flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-3 py-2 rounded-lg font-medium transition-colors"
            >
              <BrainCircuit className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline">Nueva Actividad</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>

      <ActivityFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
      />
      
      <FocusMode
        isOpen={isFocusModeOpen}
        onClose={() => setIsFocusModeOpen(false)}
      />
    </div>
  );
}
