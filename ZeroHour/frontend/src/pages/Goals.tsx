import React, { useState } from "react";
import { Target, Plus, Check, Brain, Sparkles, Trash2, ArrowUpRight } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  category: string;
  progress: number;
  milestones: { id: string; title: string; done: boolean }[];
  aiAdvice?: string;
}

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: "goal-1",
      title: "Consolidate ML & Deep Learning Algorithms",
      category: "Academics",
      progress: 65,
      milestones: [
        { id: "m1", title: "Complete Andrew Ng Deep Learning Course", done: true },
        { id: "m2", title: "Implement backpropagation from scratch", done: true },
        { id: "m3", title: "Deploy three ML classifiers to cloud", done: false }
      ],
      aiAdvice: "Secure classification validations by compiling your hyperparameter tuning plots into your lab repository."
    },
    {
      id: "goal-2",
      title: "Participate and Win Vibe2Ship Hackathon",
      category: "Professional",
      progress: 30,
      milestones: [
        { id: "m4", title: "Form study group peer alignment", done: true },
        { id: "m5", title: "Redesign frontend into premium futuristic OS", done: false },
        { id: "m6", title: "Present demo project to evaluation board", done: false }
      ],
      aiAdvice: "Avoid traditional grid structures. Implement asymmetrical zoomable canvases to immediately stun hackathon judges."
    }
  ]);

  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(goals[0]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Academics");

  // Input states for new milestones
  const [newMilestoneText, setNewMilestoneText] = useState("");

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      progress: 0,
      milestones: [
        { id: `m-${Date.now()}-1`, title: "Define goal parameters", done: false },
        { id: `m-${Date.now()}-2`, title: "Establish timeline boundary", done: false }
      ],
      aiAdvice: "Break this down into modular items. AI will recommend specific focus blocks once milestones are mapped."
    };

    setGoals([...goals, newGoal]);
    setSelectedGoal(newGoal);
    setNewTitle("");
    setShowAddGoal(false);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneText.trim() || !selectedGoal) return;

    const updatedGoals = goals.map(g => {
      if (g.id === selectedGoal.id) {
        const updatedMilestones = [
          ...g.milestones,
          { id: `m-${Date.now()}`, title: newMilestoneText, done: false }
        ];
        // Recalculate progress
        const doneCount = updatedMilestones.filter(m => m.done).length;
        const progress = Math.round((doneCount / updatedMilestones.length) * 100);
        return {
          ...g,
          milestones: updatedMilestones,
          progress
        };
      }
      return g;
    });

    setGoals(updatedGoals);
    setSelectedGoal(updatedGoals.find(g => g.id === selectedGoal.id) || null);
    setNewMilestoneText("");
  };

  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const updatedGoals = goals.map(g => {
      if (g.id === goalId) {
        const updatedMilestones = g.milestones.map(m => 
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = updatedMilestones.filter(m => m.done).length;
        const progress = Math.round((doneCount / updatedMilestones.length) * 100);
        return {
          ...g,
          milestones: updatedMilestones,
          progress
        };
      }
      return g;
    });

    setGoals(updatedGoals);
    if (selectedGoal && selectedGoal.id === goalId) {
      setSelectedGoal(updatedGoals.find(g => g.id === goalId) || null);
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    const list = goals.filter(g => g.id !== goalId);
    setGoals(list);
    if (selectedGoal?.id === goalId) {
      setSelectedGoal(list[0] || null);
    }
  };

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Long-Term Objectives
          </h2>
          <p className="text-xs text-slate-500">Align core milestones and review AI recommendations.</p>
        </div>

        <button 
          onClick={() => setShowAddGoal(true)}
          className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Formulate Goal
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left list of goals: cols 4 */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">Objective Constellations</span>
          
          {goals.length === 0 ? (
            <p className="text-xs text-slate-600 italic">No objectives mapped yet.</p>
          ) : (
            goals.map(g => {
              const isSel = selectedGoal?.id === g.id;
              return (
                <div 
                  key={g.id}
                  onClick={() => setSelectedGoal(g)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-3 relative overflow-hidden ${
                    isSel 
                      ? "bg-slate-900/60 border-cyan-500/50 shadow-lg shadow-cyan-950/15" 
                      : "bg-[#0c1322] border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/20 px-2 py-0.5 border border-cyan-900/20 rounded-full font-bold uppercase tracking-wider">{g.category}</span>
                      <h4 className="text-xs font-bold text-slate-200 mt-2 leading-snug">{g.title}</h4>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteGoal(g.id);
                      }}
                      className="p-1 hover:bg-slate-950 text-slate-600 hover:text-rose-400 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-mono text-slate-500">
                      <span>Progression</span>
                      <span>{g.progress}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${g.progress}%` }} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right details / milestone manager: cols 8 */}
        {selectedGoal ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#0c1322] border border-[#1e293b]/50 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
              
              {/* Header details */}
              <div className="pb-3 border-b border-slate-800/80 mb-4 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-mono text-slate-455 block uppercase font-bold">Goal Details</span>
                  <h3 className="text-sm font-bold text-white mt-1 leading-snug">{selectedGoal.title}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-emerald-400 font-bold block">{selectedGoal.progress}% Complete</span>
                </div>
              </div>

              {/* Milestones list */}
              <div className="space-y-4 mb-6">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">Milestones Registry</span>
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {selectedGoal.milestones.map(m => (
                    <div 
                      key={m.id}
                      onClick={() => handleToggleMilestone(selectedGoal.id, m.id)}
                      className="p-3 bg-[#05080e]/60 hover:bg-[#161B22]/40 border border-slate-900 hover:border-slate-800 rounded-xl cursor-pointer transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          m.done ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400" : "border-slate-800 bg-slate-900"
                        }`}>
                          {m.done && <Check className="w-3 h-3" />}
                        </div>
                        <span className={`text-xs ${m.done ? "line-through text-slate-500" : "text-slate-200"}`}>{m.title}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add new milestone */}
                <form onSubmit={handleAddMilestone} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="New milestone action step..."
                    value={newMilestoneText}
                    onChange={(e) => setNewMilestoneText(e.target.value)}
                    className="flex-grow px-3 py-2 bg-[#05080e] border border-slate-850 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-cyan-500/60"
                  />
                  <button 
                    type="submit"
                    className="px-3 bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-extrabold text-xs rounded-xl cursor-pointer transition shrink-0"
                  >
                    Add Step
                  </button>
                </form>
              </div>

              {/* AI Advice */}
              {selectedGoal.aiAdvice && (
                <div className="p-4 bg-gradient-to-tr from-cyan-950/20 to-indigo-950/15 border border-cyan-800/15 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2 text-cyan-400 font-mono text-[9px] font-black uppercase tracking-wider">
                    <Brain className="w-3.5 h-3.5 text-cyan-400" /> AI Strategic Suggestion
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                    "{selectedGoal.aiAdvice}"
                  </p>
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 flex items-center justify-center py-20 text-slate-600 text-xs italic">Select an objective constellation to map milestones.</div>
        )}

      </div>

      {/* Add Goal overlay */}
      {showAddGoal && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#070b13] border border-[#1e293b]/70 rounded-2xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowAddGoal(false)}
              className="absolute top-4 right-4 p-1 text-slate-500 hover:text-slate-200 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-white text-sm mb-4">Formulate Long-Term Goal</h3>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="text-[9px] font-mono text-slate-550 uppercase tracking-widest block mb-1">Goal Name</label>
                <input
                  type="text"
                  required
                  placeholder="Master ML Classification..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-550 uppercase tracking-widest block mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-lg text-slate-200 focus:outline-none text-xs"
                >
                  <option value="Academics">Academics</option>
                  <option value="Professional">Professional</option>
                  <option value="Personal">Personal</option>
                  <option value="Health">Health</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-extrabold text-xs rounded-lg transition shadow-lg shadow-cyan-500/10 cursor-pointer"
              >
                Synthesize Objective
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}
