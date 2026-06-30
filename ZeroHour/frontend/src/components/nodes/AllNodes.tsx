import React from "react";
import { 
  Target, 
  CheckSquare, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Calendar, 
  FolderGit2, 
  Flame,
  Check,
  Play,
  Users
} from "lucide-react";
import { Task, Habit, ScheduleBlock } from "../../types";

// Common Node Container styling helper
const nodeWrapperClass = (isActive: boolean, color: string) => `
  absolute select-none cursor-pointer transition-all duration-300 z-10
  ${isActive ? "scale-105 filter drop-shadow-[0_0_20px_" + color + "]" : "hover:scale-102 hover:filter hover:drop-shadow-[0_0_12px_" + color + "]"}
`;

// 1. GOAL NODE (Hexagonal styling)
export function GoalNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  const progress = node.data.progress || 0;
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(16,185,129,0.35)")}
    >
      <div 
        style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" }}
        className="w-36 h-36 bg-[#091512]/90 border-2 border-emerald-500/40 hover:border-emerald-400 flex flex-col items-center justify-center text-center p-4"
      >
        <Target className="w-5 h-5 text-emerald-400 mb-1.5 animate-pulse" />
        <span className="text-[10px] font-bold text-slate-100 line-clamp-1">{node.title}</span>
        <span className="text-[9px] font-mono text-emerald-400 mt-1">{progress}% Complete</span>
        
        {/* Simple Progress Micro Indicator */}
        <div className="w-16 h-1 bg-slate-900 rounded-full mt-2 overflow-hidden border border-slate-800">
          <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}

// 2. TASK NODE (Octagonal styling)
export function TaskNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  const task: Task = node.data;
  const isRisk = task.riskLevel === "at_risk";
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, isRisk ? "rgba(245,158,11,0.35)" : "rgba(6,182,212,0.35)")}
    >
      <div 
        style={{ clipPath: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)" }}
        className={`w-40 h-40 flex flex-col justify-between p-4 text-left border-2 ${
          isRisk 
            ? "bg-[#18110b]/90 border-amber-500/40 hover:border-amber-400" 
            : "bg-[#09111b]/90 border-cyan-500/40 hover:border-cyan-400"
        }`}
      >
        <div className="flex justify-between items-start">
          <CheckSquare className={`w-4 h-4 ${isRisk ? "text-amber-500" : "text-cyan-400"}`} />
          <span className="text-[8px] font-mono uppercase bg-slate-950 px-1 py-0.5 rounded border border-slate-850 text-slate-500">{task.category}</span>
        </div>
        <div className="my-1.5 flex-grow">
          <span className="text-[10px] font-semibold text-slate-200 line-clamp-2 leading-snug">{task.title}</span>
          <span className={`text-[8px] font-mono mt-1 block ${isRisk ? "text-amber-500 font-bold" : "text-slate-400"}`}>
            {isRisk ? "⚠️ AT RISK" : "Normal priority"}
          </span>
        </div>
        <div className="text-[7.5px] font-mono text-slate-500 flex justify-between border-t border-slate-850 pt-1.5">
          <span>{task.subtasks.filter(s => s.done).length}/{task.subtasks.length} subtasks</span>
          <span>{task.estimatedEffortMinutes}m</span>
        </div>
      </div>
    </div>
  );
}

// 3. AI INSIGHT NODE (Pulsing circular Nebula orb)
export function InsightNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(139,92,246,0.4)")}
    >
      <div className="w-40 h-40 rounded-full bg-gradient-to-tr from-purple-950/90 to-indigo-950/90 border-2 border-purple-500/45 hover:border-purple-400 flex flex-col items-center justify-center p-4 shadow-xl">
        <Sparkles className="w-6 h-6 text-purple-400 mb-2 animate-bounce" style={{ animationDuration: "3s" }} />
        <span className="text-[10px] font-black text-slate-100 tracking-wider">AI CO-PILOT</span>
        <span className="text-[8.5px] text-center text-slate-400 leading-snug mt-1 font-mono">{node.title}</span>
        
        {/* Wave visualizer */}
        <div className="mt-3 flex gap-0.5 h-3 items-end">
          <span className="w-0.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
          <span className="w-0.5 h-2.5 bg-purple-400 rounded-full animate-pulse" />
          <span className="w-0.5 h-3 bg-purple-400 rounded-full animate-pulse" />
          <span className="w-0.5 h-2 bg-purple-400 rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// 4. LEARNING NODE (Diamond style)
export function LearningNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(236,72,153,0.35)")}
    >
      <div 
        style={{ transform: "rotate(45deg)" }}
        className="w-28 h-28 bg-[#180a12]/95 border-2 border-pink-500/40 hover:border-pink-400 flex items-center justify-center text-center shadow-lg"
      >
        <div style={{ transform: "rotate(-45deg)" }} className="flex flex-col items-center justify-center p-3">
          <BookOpen className="w-4.5 h-4.5 text-pink-400 mb-1" />
          <span className="text-[9.5px] font-bold text-slate-200 line-clamp-1">{node.title}</span>
          <span className="text-[7.5px] font-mono text-pink-500 uppercase mt-0.5">{node.data.skill || "AI Skills"}</span>
        </div>
      </div>
    </div>
  );
}

// 5. KNOWLEDGE NODE (Double ring / atom nucleus)
export function KnowledgeNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(59,130,246,0.35)")}
    >
      <div className="w-32 h-32 bg-[#050e18]/90 border border-blue-500/30 hover:border-blue-400 rounded-full flex flex-col items-center justify-center text-center p-3 relative">
        {/* Double ring */}
        <div className="absolute inset-1 border border-blue-500/10 rounded-full animate-spin" style={{ animationDuration: "20s" }} />
        <div className="absolute inset-2.5 border border-dashed border-blue-500/15 rounded-full" />
        
        <FileText className="w-4.5 h-4.5 text-blue-400 mb-1.5 relative z-10" />
        <span className="text-[9.5px] font-bold text-slate-200 line-clamp-1 px-1 relative z-10">{node.title}</span>
        <span className="text-[8px] font-mono text-slate-500 mt-0.5 relative z-10">{node.data.fileCount || 4} resources</span>
      </div>
    </div>
  );
}

// 6. CALENDAR NODE (Timeline timeline cylinder)
export function CalendarNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  const block: ScheduleBlock = node.data;
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(99,102,241,0.35)")}
    >
      <div className="w-44 h-24 bg-[#0a0a18]/90 border-2 border-indigo-500/35 hover:border-indigo-400 rounded-2xl flex flex-col justify-between p-3.5 shadow-lg">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[8.5px] font-mono text-indigo-400">{block.start} - {block.end}</span>
          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
        </div>
        <span className="text-[10px] font-semibold text-slate-100 line-clamp-1">{block.taskTitle}</span>
        <span className="text-[8px] text-slate-450 italic line-clamp-1 mt-0.5 select-text">{block.reason}</span>
      </div>
    </div>
  );
}

// 7. PROJECT NODE (Group boundary boundary bubble)
export function ProjectNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(244,63,94,0.3)")}
    >
      <div className="w-48 h-28 bg-[#180a0f]/90 border-2 border-rose-500/30 hover:border-rose-400 rounded-3xl p-4 flex flex-col justify-between shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 blur-xl rounded-full" />
        <div className="flex justify-between items-start">
          <FolderGit2 className="w-5 h-5 text-rose-400" />
          <span className="text-[8px] font-mono text-rose-400 uppercase tracking-widest font-black">Group Cluster</span>
        </div>
        <div className="my-1">
          <span className="text-[11px] font-bold text-slate-100 line-clamp-1">{node.title}</span>
          <span className="text-[8.5px] text-slate-500 block leading-tight">{node.data.description || "Active Node Cluster"}</span>
        </div>
      </div>
    </div>
  );
}

// 8. HABIT NODE (Flame Streaks Check check-offs)
export function HabitNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  const habit: Habit = node.data;
  return (
    <div 
      onClick={onClick}
      style={{ left: node.x, top: node.y }}
      className={nodeWrapperClass(isActive, "rgba(244,63,94,0.35)")}
    >
      <div className="w-28 h-28 rounded-full bg-[#180a0c]/90 border-2 border-rose-500/40 hover:border-rose-400 flex flex-col items-center justify-center p-3 relative shadow-lg group">
        <Flame className="w-5 h-5 text-rose-500 group-hover:animate-bounce mb-1 animate-pulse" />
        <span className="text-[9.5px] font-bold text-slate-200 line-clamp-1 px-1 text-center">{habit.title}</span>
        
        {/* Streak Counter */}
        <span className="text-[9px] font-mono text-rose-400 mt-1 bg-rose-950/40 border border-rose-900/30 px-1.5 py-0.5 rounded-full">
          {habit.streak}🔥
        </span>
      </div>
    </div>
  );
}

// Global Node Dispatcher
export function RenderCanvasNode({ 
  node, 
  isActive, 
  onClick 
}: { 
  node: any; 
  isActive: boolean; 
  onClick: () => void; 
}) {
  switch (node.type) {
    case "goal":
      return <GoalNode node={node} isActive={isActive} onClick={onClick} />;
    case "task":
      return <TaskNode node={node} isActive={isActive} onClick={onClick} />;
    case "insight":
      return <InsightNode node={node} isActive={isActive} onClick={onClick} />;
    case "learning":
      return <LearningNode node={node} isActive={isActive} onClick={onClick} />;
    case "knowledge":
      return <KnowledgeNode node={node} isActive={isActive} onClick={onClick} />;
    case "calendar":
      return <CalendarNode node={node} isActive={isActive} onClick={onClick} />;
    case "project":
      return <ProjectNode node={node} isActive={isActive} onClick={onClick} />;
    case "habit":
      return <HabitNode node={node} isActive={isActive} onClick={onClick} />;
    default:
      return (
        <div 
          onClick={onClick}
          style={{ left: node.x, top: node.y }}
          className="absolute bg-slate-900 border border-slate-800 p-4 rounded-xl cursor-pointer"
        >
          {node.title}
        </div>
      );
  }
}
