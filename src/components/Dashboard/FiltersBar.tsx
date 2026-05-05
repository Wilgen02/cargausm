import { Search, Filter } from 'lucide-react';
import { ActivityType } from '../../domain/types';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  filterType: ActivityType | 'Todos';
  onFilterTypeChange: (value: ActivityType | 'Todos') => void;
  filterCourse: string;
  onFilterCourseChange: (value: string) => void;
  courses: string[];
}

export function FiltersBar({
  search, onSearchChange,
  filterType, onFilterTypeChange,
  filterCourse, onFilterCourseChange,
  courses
}: Props) {
  return (
    <div className="flex flex-col md:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input 
          type="text" 
          placeholder="Buscar por nombre o ramo..." 
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-600"
        />
      </div>
      
      <div className="flex gap-2">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select 
            value={filterType}
            onChange={(e) => onFilterTypeChange(e.target.value as ActivityType | 'Todos')}
            className="appearance-none bg-slate-950 border border-slate-800 text-slate-200 rounded-lg pl-10 pr-8 py-2 focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
          >
            <option value="Todos">Todos los tipos</option>
            <option value="Certamen">Certamen</option>
            <option value="Tarea">Tarea</option>
            <option value="Control">Control</option>
          </select>
        </div>

        <select 
          value={filterCourse}
          onChange={(e) => onFilterCourseChange(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-all cursor-pointer max-w-[150px] truncate"
        >
          {courses.map(course => (
            <option key={course} value={course}>{course}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
