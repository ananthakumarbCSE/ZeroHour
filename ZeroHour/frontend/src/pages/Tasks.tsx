import React, { useState } from "react";
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Users, 
  CheckSquare, 
  Flame, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Brain,
  Zap,
  Check
} from "lucide-react";
import { Task, Subtask } from "../types";
import { getCountdownString, evaluateRisk } from "../utils/helpers";
import CrisisCard from "../components/CrisisCard";
import PriorityEisenhower from "../components/PriorityEisenhower";

interface TasksProps {
  tasks: Task[];
  selectedTask: Task | null;
  setSelectedTask: (task: Task | null) => void;
  onAddTaskManually: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleTaskStatus: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onToggleDelegatable: (taskId: string, subtaskId: string | null) => void;
  onApplyEmergencyShift: (taskId: string, recoverySteps: string[]) => void;
}

export default function Tasks({
  tasks,
  selectedTask,
  setSelectedTask,
  onAddTaskManually,
  onDeleteTask,
  onToggleTaskStatus,
  onToggleSubtask,
  onToggleDelegatable,
  onApplyEmergencyShift
}: TasksProps) {
  // Manual Task Adder state
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Academics");
  const [effort, setEffort] = useState(60);
  const [urgency, setUrgency] = useState(5);
  const [importance, setImportance] = useState(5);

  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const deadlineISO = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title,
      category,
      deadline: deadlineISO,
      urgencyScore: Number(urgency),
      importanceScore: Number(importance),
      estimatedEffortMinutes: Number(effort),
      status: "pending",
      subtasks: [
        { id: `sub-${Date.now()}-1`, parentId: `task-${Date.now()}`, title: "Core outline design", done: false, microDeadline: "In 4 hours" },
        { id: `sub-${Date.now()}-2`, parentId: `task-${Date.now()}`, title: "Verification consolidation", done: false, microDeadline: "In 10 hours" }
      ],
      createdAt: new Date().toISOString(),
      riskLevel: "normal"
    };

    newTask.riskLevel = evaluateRisk(newTask);
    onAddTaskManually(newTask);
    setTitle("");
    setShowAddForm(false);
  };

  const handleToggleExpand = (taskId: string) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Page Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Execution Center
          </h2>
          <p className="text-xs text-slate-500">Configure checklists, priority structures, and routing channels.</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? "Cancel Add" : "Register Task"}
        </button>
      </div>

      {/* EMERGENCY CRISIS AREA - Large glowing shield card when tasks are at risk */}
      {tasks.some(t => t.status !== "completed" && t.riskLevel === "at_risk") && (
        <div className="w-full shrink-0">
          <CrisisCard tasks={tasks} onApplyEmergencyShift={onApplyEmergencyShift} />
        </div>
      )}

      {/* Quick Task Adder Form */}
      {showAddForm && (
        <form onSubmit={handleFormSubmit} className="bg-[#0c1322] border border-[#1e293b]/70 p-5 rounded-2xl space-y-4 shadow-xl max-w-lg">
          <div className="flex gap-4">
            <div className="flex-grow">
              <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Task Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Review AWS deployment patterns..."
                className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-[#05080e] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              >
                <option value="Academics">Academics</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-[9px] font-mono text-slate-550 block mb-1">Effort (minutes)</label>
              <input
                type="number"
                value={effort}
                onChange={(e) => setEffort(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-xl text-xs text-slate-200"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-550 block mb-1">Urgency (1-10)</label>
              <input
                type="range" min="1" max="10"
                value={urgency}
                onChange={(e) => setUrgency(Number(e.target.value))}
                className="w-full h-2 mt-2"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-550 block mb-1">Importance (1-10)</label>
              <input
                type="range" min="1" max="10"
                value={importance}
                onChange={(e) => setImportance(Number(e.target.value))}
                className="w-full h-2 mt-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-black rounded-xl cursor-pointer transition shadow-lg shadow-cyan-500/10"
          >
            Create OS Task
          </button>
        </form>
      )}

      {/* Main Layout Section: Asymmetrical Left columns and Right Side console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Backlog: Expandable execution tasks (cols 7) */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">OS Focus Backlog</span>
          
          <div className="space-y-2.5">
            {tasks.length === 0 ? (
              <div className="py-12 text-center text-slate-600 italic">No items logged. Click 'Register Task' above.</div>
            ) : (
              tasks.map(t => {
                const isExpanded = expandedTaskId === t.id;
                const countdown = getCountdownString(t.deadline);
                const isAtRisk = t.riskLevel === "at_risk";
                
                return (
                  <div 
                    key={t.id}
                    className={`bg-[#0c1322] border rounded-2xl transition-all duration-300 overflow-hidden ${
                      isAtRisk 
                        ? "border-amber-500/25 bg-[#18110b]/40 hover:bg-[#18110b]/60" 
                        : "border-[#1e293b]/40 hover:border-slate-800"
                    }`}
                  >
                    {/* Collapsed view header */}
                    <div 
                      onClick={() => handleToggleExpand(t.id)}
                      className="p-4 flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 flex-grow min-w-0">
                        <CheckSquare 
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTaskStatus(t.id);
                          }}
                          className={`w-4 h-4 shrink-0 transition ${t.status === "completed" ? "text-emerald-450" : "text-slate-500 hover:text-cyan-400"}`} 
                        />
                        <div className="min-w-0 flex-grow">
                          <span className={`text-xs font-bold text-slate-200 block truncate ${t.status === "completed" ? "line-through text-slate-600 font-medium" : ""}`}>
                            {t.title}
                          </span>
                          <div className="flex items-center gap-2 mt-0.5 text-[8.5px] font-mono text-slate-500">
                            <span className="uppercase text-slate-600">{t.category}</span>
                            <span>•</span>
                            <span className={isAtRisk ? "text-amber-500 font-bold" : "text-slate-500"}>{countdown.text}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleDelegatable(t.id, null);
                          }}
                          className={`p-1 rounded-lg hover:bg-slate-900 transition ${t.delegatable ? "text-cyan-400" : "text-slate-600 hover:text-slate-400"}`}
                        >
                          <Users className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTask(t.id);
                          }}
                          className="p-1 hover:bg-slate-900 text-slate-600 hover:text-rose-400 rounded-lg transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                      </div>
                    </div>

                    {/* Expanded details container */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-[#1e293b]/45 bg-[#05080e]/45 space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-[10px] text-slate-400 font-mono">
                          <div>
                            <span>Urgency: <strong className="text-cyan-400">{t.urgencyScore}/10</strong></span>
                            <div className="w-24 h-1 bg-slate-900 rounded-full mt-1"><div className="h-full bg-cyan-400" style={{ width: `${t.urgencyScore*10}%` }} /></div>
                          </div>
                          <div>
                            <span>Importance: <strong className="text-indigo-400">{t.importanceScore}/10</strong></span>
                            <div className="w-24 h-1 bg-slate-900 rounded-full mt-1"><div className="h-full bg-indigo-400" style={{ width: `${t.importanceScore*10}%` }} /></div>
                          </div>
                        </div>

                        {/* Expandable subtasks checklist */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Milestones Registry</span>
                          {t.subtasks.map(sub => (
                            <div 
                              key={sub.id}
                              onClick={() => onToggleSubtask(t.id, sub.id)}
                              className="p-2.5 bg-slate-950/80 border border-slate-900/60 hover:border-slate-800 rounded-xl cursor-pointer transition flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                                  sub.done ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400" : "border-slate-800 bg-slate-900"
                                }`}>
                                  {sub.done && <Check className="w-2.5 h-2.5" />}
                                </div>
                                <span className={`text-[11px] ${sub.done ? "line-through text-slate-600" : "text-slate-350"}`}>{sub.title}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleDelegatable(t.id, sub.id);
                                  }}
                                  className={`p-0.5 rounded hover:bg-slate-900 transition ${sub.delegatable ? "text-cyan-400" : "text-slate-650 hover:text-slate-300"}`}
                                >
                                  <Users className="w-3 h-3" />
                                </button>
                                <span className="text-[8.5px] text-slate-650 font-mono italic">{sub.microDeadline}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right Dashboard Console: Priority map (cols 5) */}
        <div className="lg:col-span-5 space-y-6">
          <PriorityEisenhower 
            tasks={tasks} 
            onToggleStatus={onToggleTaskStatus} 
            onSelectTask={setSelectedTask} 
          />
        </div>

      </div>

    </div>
  );
}
