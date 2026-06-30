import React, { useState } from "react";
import { Calendar as CalIcon, Clock, Download, Shuffle, Loader2, Sparkles } from "lucide-react";
import { ScheduleBlock, Task } from "../types";

interface CalendarProps {
  schedule: ScheduleBlock[];
  onPlanDay: () => void;
  planningDay: boolean;
  onExportICS: () => void;
}

export default function Calendar({
  schedule,
  onPlanDay,
  planningDay,
  onExportICS
}: CalendarProps) {
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("day");

  const hours = [
    "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
  ];

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Timeline Scheduler
          </h2>
          <p className="text-xs text-slate-500">Autonomous allocation of daily focus slots based on deadline proximity.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#0d1527] border border-[#1e293b]/70 p-0.5 rounded-xl text-xs font-mono font-medium">
            <button 
              onClick={() => setViewMode("day")}
              className={`px-3 py-1.5 rounded-lg transition ${viewMode === "day" ? "bg-cyan-500 text-black font-extrabold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Day
            </button>
            <button 
              onClick={() => setViewMode("week")}
              className={`px-3 py-1.5 rounded-lg transition ${viewMode === "week" ? "bg-cyan-500 text-black font-extrabold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Week
            </button>
            <button 
              onClick={() => setViewMode("month")}
              className={`px-3 py-1.5 rounded-lg transition ${viewMode === "month" ? "bg-cyan-500 text-black font-extrabold" : "text-slate-400 hover:text-slate-200"}`}
            >
              Month
            </button>
          </div>

          <button 
            onClick={onPlanDay}
            disabled={planningDay}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 text-xs font-mono font-black border border-slate-750/70 rounded-xl flex items-center gap-1 cursor-pointer disabled:text-slate-600"
          >
            {planningDay ? <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Shuffle className="w-3.5 h-3.5 text-cyan-400" />}
            REPLAN
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left main timeline grid (cols 8) */}
        <div className="lg:col-span-8 bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          
          {viewMode === "day" ? (
            <div className="space-y-1 relative">
              {/* Draw time slot rows */}
              {hours.map((hour, idx) => {
                // Find if a focus block matches this hour slot
                const activeBlock = schedule.find(b => {
                  const startHour = b.start.split(":")[0];
                  return startHour === hour.split(":")[0];
                });

                const isCrisis = activeBlock?.taskTitle.startsWith("EMERGENCY");

                return (
                  <div key={hour} className="flex gap-4 items-center border-b border-[#1e293b]/25 py-3 relative min-h-[58px]">
                    <span className="text-[10px] font-mono text-slate-500 w-12 text-right">{hour}</span>
                    
                    <div className="flex-grow relative h-full">
                      {activeBlock ? (
                        <div className={`p-2.5 rounded-xl border text-xs flex justify-between items-center transition shadow-md ${
                          isCrisis 
                            ? "bg-amber-500/5 border-amber-500/30 text-amber-500 font-bold" 
                            : "bg-indigo-500/5 border-indigo-500/25 text-indigo-400"
                        }`}>
                          <div>
                            <span className="font-bold text-slate-200 block">{activeBlock.taskTitle}</span>
                            <span className="text-[9px] text-slate-500 font-mono mt-0.5 block leading-tight">{activeBlock.reason}</span>
                          </div>
                          <span className="text-[8.5px] font-mono shrink-0 uppercase tracking-widest text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-900">
                            {isCrisis ? "Emergency Focus" : "Focus Slot"}
                          </span>
                        </div>
                      ) : (
                        <div className="h-4 border-t border-dashed border-slate-900/40 w-full" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center text-xs text-slate-500 font-mono italic">
              Weekly / Monthly OS schedule matrix. Under AI optimization models...
            </div>
          )}

        </div>

        {/* Right timeline details / exports panel (cols 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-fit">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-4">Timeline Actions</span>
            
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-tr from-indigo-950/20 to-purple-950/20 border border-indigo-900/20 rounded-xl text-xs leading-relaxed text-slate-350 font-mono">
                <div className="flex items-center gap-2 mb-2 text-indigo-400 font-black">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> TIMELINE INSIGHTS
                </div>
                Your timeline syncs automatically with active cognitive loads. If deadlines are extended, click 'REPLAN' to safely re-budget buffers.
              </div>

              <button 
                onClick={onExportICS}
                className="w-full py-3 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 rounded-xl text-xs text-slate-300 font-extrabold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-black/10"
              >
                <Download className="w-4 h-4 text-cyan-400" /> EXPORT TO CALENDAR (.ics)
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
