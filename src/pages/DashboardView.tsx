import { useState, useMemo } from 'react';
import { useActivities } from '../hooks/useActivities';
import { CountdownWidget } from '../components/Dashboard/CountdownWidget';
import { ActivityList } from '../components/Dashboard/ActivityList';
import { FiltersBar } from '../components/Dashboard/FiltersBar';
import { ActivityFormModal } from '../components/Dashboard/ActivityFormModal';
import { DeliveryModal } from '../components/Dashboard/DeliveryModal';
import { HeatmapWidget } from '../components/Dashboard/HeatmapWidget';
import { SuccessRateWidget } from '../components/Dashboard/SuccessRateWidget';
import { Activity, ActivityType } from '../domain/types';
import { Clock } from 'lucide-react';

export function DashboardView() {
  const { activities, addActivity, updateActivity, removeActivity, deliverActivity, isLoading } = useActivities();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<ActivityType | 'Todos'>('Todos');
  const [filterCourse, setFilterCourse] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | undefined>(undefined);
  
  const [deliveryActivity, setDeliveryActivity] = useState<Activity | undefined>(undefined);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      if (activity.completed) return false; // Hide completed activities
      const matchSearch = activity.name.toLowerCase().includes(search.toLowerCase()) || activity.course.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === 'Todos' || activity.type === filterType;
      const matchCourse = filterCourse === 'Todos' || activity.course === filterCourse;
      return matchSearch && matchType && matchCourse;
    });
  }, [activities, search, filterType, filterCourse]);

  const uniqueCourses = useMemo(() => {
    const courses = new Set(activities.map(a => a.course));
    return ['Todos', ...Array.from(courses)];
  }, [activities]);
  
  const existingFolders = useMemo(() => {
    const folders = new Set(activities.map(a => a.folder_name).filter(Boolean) as string[]);
    return Array.from(folders);
  }, [activities]);

  const weeklyStudyTime = useMemo(() => {
    const totalSeconds = activities.reduce((acc, curr) => acc + (curr.time_spent_seconds || 0), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    const timeByCourse: Record<string, number> = {};
    activities.forEach(a => {
      if (a.time_spent_seconds) {
        if (!timeByCourse[a.course]) timeByCourse[a.course] = 0;
        timeByCourse[a.course] += a.time_spent_seconds;
      }
    });
    
    const topCourse = Object.entries(timeByCourse).sort((a, b) => b[1] - a[1])[0];
    const topCourseHours = topCourse ? Math.floor(topCourse[1] / 3600) : 0;
    const topCourseMins = topCourse ? Math.floor((topCourse[1] % 3600) / 60) : 0;

    return { hours, minutes, topCourseName: topCourse?.[0], topCourseHours, topCourseMins };
  }, [activities]);

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingActivity(undefined);
    setIsModalOpen(false);
  };

  const handleSave = async (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingActivity) {
      await updateActivity(editingActivity.id, activity);
    } else {
      await addActivity(activity);
    }
    handleCloseModal();
  };
  
  const handleDeliverRequest = async (activity: Activity) => {
    console.log("Opening delivery modal for:", activity.type, activity.id);
    try {
      setDeliveryActivity(activity);
      setIsDeliveryModalOpen(true);
    } catch (error) {
      console.error("Error in handleDeliverRequest:", error);
      alert('Hubo un error al procesar la entrega.');
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4 text-slate-100">Mi Carga Académica</h2>
              <FiltersBar 
                search={search}
                onSearchChange={setSearch}
                filterType={filterType}
                onFilterTypeChange={setFilterType}
                filterCourse={filterCourse}
                onFilterCourseChange={setFilterCourse}
                courses={uniqueCourses}
              />
              
              <div className="mt-6">
                {isLoading ? (
                  <div className="animate-pulse space-y-3">
                    <div className="h-16 bg-slate-800 rounded-lg w-full"></div>
                    <div className="h-16 bg-slate-800 rounded-lg w-full"></div>
                    <div className="h-16 bg-slate-800 rounded-lg w-full"></div>
                  </div>
                ) : (
                  <ActivityList 
                    activities={filteredActivities} 
                    onEdit={handleEdit}
                    onDelete={removeActivity}
                    onDeliverRequest={handleDeliverRequest}
                  />
                )}
              </div>
           </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-medium mb-1">Tiempo de Estudio</p>
              <h3 className="text-2xl font-bold text-slate-100">{weeklyStudyTime.hours}h {weeklyStudyTime.minutes}m</h3>
              {weeklyStudyTime.topCourseName && (
                <p className="text-xs text-slate-500 mt-2">
                  Mayormente: <strong className="text-emerald-400 font-medium">{weeklyStudyTime.topCourseName}</strong> ({weeklyStudyTime.topCourseHours}h {weeklyStudyTime.topCourseMins}m)
                </p>
              )}
            </div>
          </div>
          
          <CountdownWidget activities={activities} isLoading={isLoading} />
          {!isLoading && <SuccessRateWidget activities={activities} />}
          {!isLoading && <HeatmapWidget activities={activities} />}
        </div>
      </div>

      <ActivityFormModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        onSave={handleSave} 
        initialData={editingActivity}
      />
      
      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => {
          setIsDeliveryModalOpen(false);
          setDeliveryActivity(undefined);
        }}
        activity={deliveryActivity}
        onDeliver={deliverActivity}
        existingFolders={existingFolders}
      />
    </>
  );
}
