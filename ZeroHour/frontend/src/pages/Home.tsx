import React from "react";
import { 
  Sparkles, 
  Activity, 
  CalendarDays, 
  Target, 
  Zap, 
  Plus, 
  BrainCircuit, 
  Clock,
  ArrowUpRight
} from "lucide-react";
import { Task, Habit, ScheduleBlock } from "../types";
import { getCountdownString } from "../utils/helpers";
import { useRouter } from "../utils/Router";

interface HomeProps {
  username: string;
  tasks: Task[];
  habits: Habit[];
  schedule: ScheduleBlock[];
  onPlanDay: () => void;
  planningDay: boolean;
}

export default function Home({
  username,
  tasks,
  habits,
  schedule,
  onPlanDay,
  planningDay
}: HomeProps) {
  const { navigate } = useRouter();

  const pendingTasks = tasks.filter(t => t.status !== "completed");
  const upcomingDeadlineTask = pendingTasks[0] || null;

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Greetings section */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Welcome back, {username || "User"}
          </h2>
          <p className="text-xs text-slate-500 font-mono tracking-wider uppercase mt-1">
            ZeroHour Dashboard
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/50 border border-slate-800 px-3 py-1.5 rounded-xl font-mono">
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Everything is running smoothly</span>
        </div>
      </div>

      {/* Proactive AI Daily Summary card */}
      <div className="bg-gradient-to-tr from-cyan-950/20 to-indigo-950/20 border border-cyan-800/20 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full" />
        
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-cyan-950 border border-cyan-900/55 rounded-xl">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest font-black">
            Daily Summary
          </span>
        </div>

        <h3 className="text-sm font-semibold text-slate-100 leading-relaxed max-w-2xl mb-4">
          You have a busy morning ahead. We scheduled a buffer from 12:15 to 14:15 to help you catch up on your tasks.
        </h3>

        <div className="flex gap-3">
          <button 
            onClick={onPlanDay}
            disabled={planningDay}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-black rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-lg shadow-cyan-500/10 disabled:bg-slate-800 disabled:text-slate-500"
          >
            <Zap className="w-3.5 h-3.5" /> {planningDay ? "Planning..." : "Plan Day"}
          </button>
          <button 
            onClick={() => navigate("/workspace")}
            className="px-4 py-2 border border-slate-800 hover:border-slate-700 text-slate-350 hover:text-slate-100 text-xs font-semibold rounded-xl cursor-pointer transition flex items-center gap-1"
          >
            Open Workspace <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Column: Recent Projects and Shortcuts (cols 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Recent active directories / projects */}
          <div className="bg-[#0c1322] border border-[#1e293b]/50 rounded-2xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Recent Active Projects</span>
              <span className="text-[9px] font-mono text-slate-500">2 active directories</span>
            </div>

            <div className="space-y-3">
              <div 
                onClick={() => navigate("/workspace")}
                className="p-3.5 bg-[#05080e]/60 hover:bg-[#161B22]/40 border border-[#1e293b]/40 hover:border-cyan-500/30 rounded-xl cursor-pointer transition flex justify-between items-center"
              >
                <div>
                  <span className="text-xs font-bold text-slate-100 block">Vibe2Ship Hackathon Sprint</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Designing futuristic OS interfaces and mapping connections.</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-600 hover:text-cyan-400" />
              </div>

              <div 
                onClick={() => navigate("/workspace")}
                className="p-3.5 bg-[#05080e]/60 hover:bg-[#161B22]/40 border border-[#1e293b]/40 hover:border-cyan-500/30 rounded-xl cursor-pointer transition flex justify-between items-center"
              >
                <div>
                  <span className="text-xs font-bold text-slate-100 block">Academics Project Sync</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Completing remaining ML classification lab reports.</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-600 hover:text-cyan-400" />
              </div>
            </div>
          </div>

          {/* Habits progress tracker widget */}
          <div className="bg-[#0c1322] border border-[#1e293b]/50 rounded-2xl p-5 shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-4">Habit Streaks</span>
            <div className="grid grid-cols-2 gap-4">
              {habits.map(h => (
                <div key={h.id} className="p-3 bg-[#05080e]/40 border border-slate-900 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">{h.title}</span>
                    <span className="text-[9px] font-mono text-slate-550 italic uppercase">{h.frequency}</span>
                  </div>
                  <span className="text-xs font-mono text-rose-400 font-bold bg-rose-500/5 px-2 py-0.5 rounded border border-rose-950/20">
                    {h.streak}🔥
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Upcoming tasks and schedule timeline (cols 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Critical Task alerts */}
          <div className="bg-[#0c1322] border border-[#1e293b]/50 rounded-2xl p-5 shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-3">Upcoming Tasks</span>
            {upcomingDeadlineTask ? (
              <div 
                onClick={() => navigate("/tasks")}
                className="p-3.5 bg-amber-500/5 border border-amber-500/25 rounded-xl cursor-pointer hover:bg-amber-500/10 transition flex flex-col gap-2"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-100 leading-snug">{upcomingDeadlineTask.title}</span>
                  <span className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-wider shrink-0 bg-amber-500/15 border border-amber-500/20 px-2 py-0.5 rounded">
                    {getCountdownString(upcomingDeadlineTask.deadline).text}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1.5 border-t border-amber-500/10">
                  <span>Estimated: {upcomingDeadlineTask.estimatedEffortMinutes} minutes</span>
                  <span className="font-semibold text-slate-455 hover:underline flex items-center gap-0.5">View details <ArrowUpRight className="w-3 h-3" /></span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-650 text-xs italic">No urgent tasks remaining. Clear buffer.</div>
            )}
          </div>

          {/* Scheduled block timeline */}
          <div className="bg-[#0c1322] border border-[#1e293b]/50 rounded-2xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Today's Focus Timeline</span>
              <span className="text-[9px] font-mono text-cyan-400 cursor-pointer hover:underline" onClick={() => navigate("/calendar")}>View Calendar</span>
            </div>

            <div className="space-y-3.5 max-h-[170px] overflow-y-auto pr-1">
              {schedule.length === 0 ? (
                <p className="text-[10px] text-slate-600 italic text-center py-6">No scheduled focus blocks. Replan timeline.</p>
              ) : (
                schedule.map(block => (
                  <div key={block.id} className="relative pl-4 border-l-2 border-[#1e293b] hover:border-cyan-500 transition-colors">
                    <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-cyan-500/60" />
                    <div className="text-[8.5px] font-mono text-slate-550 mb-0.5">{block.start} - {block.end}</div>
                    <span className="text-xs font-bold text-slate-100 block leading-tight">{block.taskTitle}</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
