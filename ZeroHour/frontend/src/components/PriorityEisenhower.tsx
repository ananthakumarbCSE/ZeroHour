import React from "react";
import { Task } from "../types";
import { getCountdownString, getEisenhowerQuad } from "../utils/helpers";
import { AlertCircle, Clock, CheckCircle2, ChevronRight } from "lucide-react";

interface PriorityEisenhowerProps {
  tasks: Task[];
  onToggleStatus: (id: string) => void;
  onSelectTask: (task: Task) => void;
}

export default function PriorityEisenhower({ tasks, onToggleStatus, onSelectTask }: PriorityEisenhowerProps) {
  const quadrants = {
    "Do Now": [] as Task[],
    "Schedule": [] as Task[],
    "Delegate/Simplify": [] as Task[],
    "Drop/Postpone": [] as Task[]
  };

  tasks.forEach((task) => {
    const quad = getEisenhowerQuad(task.urgencyScore, task.importanceScore);
    if (task.status !== "completed") {
      quadrants[quad].push(task);
    }
  });

  return (
    <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 flex flex-col h-full" id="priority-engine">
      <div className="flex justify-between items-center mb-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Priority Engine</label>
          <span className="text-[11px] text-slate-400">Eisenhower 2x2 Matrix</span>
        </div>
        <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/20 uppercase tracking-wider">
          Auto-Ranking Active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
        {/* DO NOW */}
        <div className="bg-[#0A0E14]/65 border border-amber-500/20 hover:border-amber-500/40 rounded-xl p-3.5 relative overflow-hidden flex flex-col justify-between transition-colors">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold font-mono text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Do Now (Urgent & Important)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Q1</span>
          </div>
          <div className="space-y-2.5 flex-grow overflow-y-auto max-h-[160px] pr-1">
            {quadrants["Do Now"].length === 0 ? (
              <p className="text-[11px] text-slate-600 italic py-2">Clear. No current critical blocks.</p>
            ) : (
              quadrants["Do Now"].map((t) => {
                const countdown = getCountdownString(t.deadline);
                return (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className={`text-xs p-2.5 rounded-lg border cursor-pointer transition flex flex-col gap-1.5 ${
                      t.riskLevel === "at_risk"
                        ? "bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/30"
                        : "bg-[#161B22] hover:bg-[#1a2230] border-slate-800"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-slate-200 line-clamp-1">{t.title}</span>
                      <span className={`text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded ${t.riskLevel === "at_risk" ? "text-amber-500 font-bold animate-pulse" : "text-slate-400"}`}>
                        {countdown.text}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 italic">{t.category}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStatus(t.id);
                        }}
                        className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 font-medium bg-[#0A0E14] px-1.5 py-0.5 rounded border border-slate-800"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SCHEDULE */}
        <div className="bg-[#0A0E14]/40 border border-slate-800/80 hover:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between transition-colors opacity-85">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Schedule (Important, Not Urgent)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Q2</span>
          </div>
          <div className="space-y-2.5 flex-grow overflow-y-auto max-h-[160px] pr-1">
            {quadrants["Schedule"].length === 0 ? (
              <p className="text-[11px] text-slate-600 italic py-2">No planned blocks. Build system buffers.</p>
            ) : (
              quadrants["Schedule"].map((t) => {
                const countdown = getCountdownString(t.deadline);
                return (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="text-xs p-2.5 bg-[#161B22] hover:bg-[#1a2230] border border-slate-800 rounded-lg cursor-pointer transition flex flex-col gap-1.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-slate-200 line-clamp-1">{t.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{countdown.text}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 italic">{t.category}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStatus(t.id);
                        }}
                        className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 font-medium bg-[#0A0E14] px-1.5 py-0.5 rounded border border-slate-800"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* DELEGATE / SIMPLIFY */}
        <div className="bg-[#0A0E14]/40 border border-slate-800/80 hover:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between transition-colors opacity-85">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold font-mono text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              Simplify (Urgent, Not Important)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Q3</span>
          </div>
          <div className="space-y-2.5 flex-grow overflow-y-auto max-h-[160px] pr-1">
            {quadrants["Delegate/Simplify"].length === 0 ? (
              <p className="text-[11px] text-slate-600 italic py-2">No urgent routines found.</p>
            ) : (
              quadrants["Delegate/Simplify"].map((t) => {
                const countdown = getCountdownString(t.deadline);
                return (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="text-xs p-2.5 bg-[#161B22] hover:bg-[#1a2230] border border-slate-800 rounded-lg cursor-pointer transition flex flex-col gap-1.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-slate-200 line-clamp-1">{t.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{countdown.text}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 italic">{t.category}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStatus(t.id);
                        }}
                        className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 font-medium bg-[#0A0E14] px-1.5 py-0.5 rounded border border-slate-800"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ELIMINATE / POSTPONE */}
        <div className="bg-[#0A0E14]/25 border border-slate-800/50 hover:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between transition-colors opacity-70">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
              Eliminate (Not Urgent / Not Imp)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Q4</span>
          </div>
          <div className="space-y-2.5 flex-grow overflow-y-auto max-h-[160px] pr-1">
            {quadrants["Drop/Postpone"].length === 0 ? (
              <p className="text-[11px] text-slate-600 italic py-2">No items postponed.</p>
            ) : (
              quadrants["Drop/Postpone"].map((t) => {
                const countdown = getCountdownString(t.deadline);
                return (
                  <div
                    key={t.id}
                    onClick={() => onSelectTask(t)}
                    className="text-xs p-2.5 bg-[#161B22] hover:bg-[#1a2230] border border-slate-800 rounded-lg cursor-pointer transition flex flex-col gap-1.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-slate-200 line-clamp-1">{t.title}</span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{countdown.text}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 italic">{t.category}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStatus(t.id);
                        }}
                        className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 font-medium bg-[#0A0E14] px-1.5 py-0.5 rounded border border-slate-800"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
