import { useMemo, useState } from 'react';
import { Activity } from '../../domain/types';
import { TrendingUp, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Props {
  activities: Activity[];
}

export function SuccessRateWidget({ activities }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  const courseStats = useMemo(() => {
    const stats: Record<string, { totalWeight: number; weightedSum: number; risk: number; count: number }> = {};

    activities.forEach(activity => {
      const course = activity.course;
      if (!stats[course]) {
        stats[course] = { totalWeight: 0, weightedSum: 0, risk: 0, count: 0 };
      }
      
      stats[course].count++;

      if (activity.completed && activity.grade !== undefined && activity.grade !== null) {
        const weight = activity.weight || 0;
        stats[course].totalWeight += weight;
        stats[course].weightedSum += (activity.grade * (weight / 100));
      }
    });

    return Object.entries(stats).map(([course, stat]) => {
      let successRate = 100;
      
      if (stat.totalWeight > 0) {
        const currentAverage = (stat.weightedSum / stat.totalWeight) * 100;
        
        // Let's define success rate based on average. 55 is passing (50%). 100 is 100%. 0 is 0%.
        // successRate = (currentAverage / 100) * 100 => just currentAverage.
        successRate = currentAverage;
      } else {
        successRate = 100; // No data = 100% safe
      }

      return {
        course,
        successRate,
        hasData: stat.totalWeight > 0
      };
    }).sort((a, b) => a.successRate - b.successRate); // Riskiest first
  }, [activities]);

  const getColorClass = (rate: number, hasData: boolean) => {
    if (!hasData) return "text-slate-500 bg-slate-800/50";
    if (rate < 55) return "text-rose-400 bg-rose-500/10 border border-rose-500/20";
    if (rate < 65) return "text-amber-400 bg-amber-500/10 border border-amber-500/20";
    return "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20";
  };

  if (courseStats.length === 0) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-slate-400" />
          <h3 className="font-medium text-slate-200">Tasa de Éxito</h3>
        </div>
        
        <div className="flex items-center gap-4">
          {!isExpanded && (
            <div className="flex gap-2">
              {courseStats.slice(0, 3).map(stat => (
                <div key={stat.course} className={cn("px-2 py-0.5 rounded text-xs font-medium", getColorClass(stat.successRate, stat.hasData))}>
                  {stat.course.substring(0, 3).toUpperCase()} {stat.hasData ? Math.round(stat.successRate) + '%' : '--'}
                </div>
              ))}
            </div>
          )}
          {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4 pt-0 border-t border-slate-800/50 animate-in slide-in-from-top-4 fade-in duration-200">
          <div className="divide-y divide-slate-800/50">
            {courseStats.map(stat => (
              <div key={stat.course} className="py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  {stat.hasData && stat.successRate < 55 && <AlertCircle className="w-4 h-4 text-rose-400" />}
                  {stat.course}
                </span>
                
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full", stat.hasData ? (stat.successRate < 55 ? "bg-rose-500" : stat.successRate < 65 ? "bg-amber-500" : "bg-emerald-500") : "bg-slate-700")} 
                      style={{ width: `${stat.hasData ? Math.min(100, Math.max(0, stat.successRate)) : 0}%` }}
                    />
                  </div>
                  <span className={cn("text-xs font-bold w-10 text-right tabular-nums", stat.hasData ? (stat.successRate < 55 ? "text-rose-400" : stat.successRate < 65 ? "text-amber-400" : "text-emerald-400") : "text-slate-500")}>
                    {stat.hasData ? Math.round(stat.successRate) + '%' : '--'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
