import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ActivitiesProvider } from './hooks/useActivities';
import { CoursesProvider } from './hooks/useCourses';
import { DashboardLayout } from './components/Layout/DashboardLayout';
import { DashboardView } from './pages/DashboardView';
import { PlannerView } from './pages/PlannerView';
import { CalendarView } from './pages/CalendarView';
import { ArchiveView } from './pages/ArchiveView';
import { GradesView } from './pages/GradesView';
import { FlashcardsView } from './pages/FlashcardsView';
import { CoursesView } from './pages/CoursesView';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AuthView } from './pages/AuthView';
import { Loader2 } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-emerald-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <CoursesProvider>
      <ActivitiesProvider>
        {children}
      </ActivitiesProvider>
    </CoursesProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthView />} />
          <Route 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardView />} />
            <Route path="/planificador" element={<PlannerView />} />
            <Route path="/calendario" element={<CalendarView />} />
            <Route path="/archivo" element={<ArchiveView />} />
            <Route path="/calificaciones" element={<GradesView />} />
            <Route path="/flashcards" element={<FlashcardsView />} />
            <Route path="/ramos" element={<CoursesView />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
