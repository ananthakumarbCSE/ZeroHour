import React, { useState, useEffect } from "react";
import InteractiveCanvas from "../components/InteractiveCanvas";
import { RenderCanvasNode } from "../components/nodes/AllNodes";
import { Task, Habit, ScheduleBlock } from "../types";
import { Plus, X, BrainCircuit, Play, Sparkles, RefreshCw, Send, Check } from "lucide-react";
import SmartCapture from "../components/SmartCapture";
import VoiceCopilot from "../components/VoiceCopilot";

interface WorkspaceProps {
  tasks: Task[];
  habits: Habit[];
  schedule: ScheduleBlock[];
  currentTime: string;
  onVoiceAction: (actionType: string, payload: any) => void;
  onTaskCaptured: (parsed: any) => void;
  onToggleTaskStatus: (id: string) => void;
  onToggleHabit: (id: string) => void;
}

interface NodeData {
  id: string;
  x: number;
  y: number;
  type: "goal" | "task" | "insight" | "learning" | "knowledge" | "calendar" | "project" | "habit";
  title: string;
  data: any;
}

export default function Workspace({
  tasks,
  habits,
  schedule,
  currentTime,
  onVoiceAction,
  onTaskCaptured,
  onToggleTaskStatus,
  onToggleHabit
}: WorkspaceProps) {
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);

  // New Node Form overlay state
  const [showAddNode, setShowAddNode] = useState(false);
  const [newNodeTitle, setNewNodeTitle] = useState("");
  const [newNodeType, setNewNodeType] = useState<NodeData["type"]>("task");

  // Re-generate nodes based on active state of parent app
  useEffect(() => {
    const list: NodeData[] = [
      // Central AI Insight Node
      {
        id: "node-center-insight",
        x: 800,
        y: 800,
        type: "insight",
        title: "Core active",
        data: { text: "Core" }
      },
      // Goals Node
      {
        id: "node-goal-ml",
        x: 520,
        y: 540,
        type: "goal",
        title: "Master ML Classification",
        data: { progress: 65 }
      },
      // Learning Node
      {
        id: "node-learn-code",
        x: 1080,
        y: 540,
        type: "learning",
        title: "LeetCode Grind",
        data: { skill: "Data Structures & Algorithms" }
      },
      // Knowledge Hub Node
      {
        id: "node-knowledge-lec",
        x: 1100,
        y: 780,
        type: "knowledge",
        title: "Lecture Notes",
        data: { fileCount: 8 }
      },
      // Project Node
      {
        id: "node-project-vibe",
        x: 800,
        y: 1100,
        type: "project",
        title: "Vibe2Ship Hackathon",
        data: { description: "Dynamic OS building sprint" }
      }
    ];

    // Dynamic Task Nodes
    if (tasks.length > 0) {
      tasks.forEach((t, idx) => {
        list.push({
          id: `node-task-${t.id}`,
          x: idx === 0 ? 500 : idx === 1 ? 480 : 540,
          y: idx === 0 ? 760 : idx === 1 ? 950 : 1120,
          type: "task",
          title: t.title,
          data: t
        });
      });
    }

    // Dynamic Habit Nodes
    if (habits.length > 0) {
      habits.forEach((h, idx) => {
        list.push({
          id: `node-habit-${h.id}`,
          x: 800 + (idx === 0 ? -120 : 120),
          y: 430,
          type: "habit",
          title: h.title,
          data: h
        });
      });
    }

    // Dynamic Calendar Nodes
    if (schedule.length > 0) {
      schedule.forEach((b, idx) => {
        list.push({
          id: `node-cal-${b.id}`,
          x: 1080,
          y: 950 + idx * 140,
          type: "calendar",
          title: b.taskTitle,
          data: b
        });
      });
    }

    setNodes(list);
  }, [tasks, habits, schedule]);

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeTitle.trim()) return;

    const id = `custom-node-${Date.now()}`;
    const newNode: NodeData = {
      id,
      x: 800 + (Math.random() - 0.5) * 300,
      y: 800 + (Math.random() - 0.5) * 300,
      type: newNodeType,
      title: newNodeTitle,
      data: newNodeType === "goal" ? { progress: 10 } : newNodeType === "knowledge" ? { fileCount: 1 } : {}
    };

    setNodes(prev => [...prev, newNode]);
    setNewNodeTitle("");
    setShowAddNode(false);
    setSelectedNode(newNode);
  };

  return (
    <div className="flex-grow flex flex-col relative h-full">
      <div className="flex justify-between items-center mb-4 px-2 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Neural Canvas Workspace
          </h2>
          <p className="text-xs text-slate-500">Asymmetrical knowledge graph mapping active synapses.</p>
        </div>

        <button 
          onClick={() => setShowAddNode(true)}
          className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-cyan-500/10"
        >
          <Plus className="w-4 h-4" /> Synthesize Node
        </button>
      </div>

      {/* The Interactive Infinite Zoom/Pan Canvas */}
      <div className="flex-grow relative border border-[#1e293b]/60 rounded-3xl overflow-hidden bg-[#03060a]">
        <InteractiveCanvas>
          {/* SVG Connection Paths layer */}
          <svg className="absolute inset-0 w-[2000px] h-[2000px] pointer-events-none z-0">
            <defs>
              <linearGradient id="grad-pulse" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Render lines from all outer nodes to the central Insight node (x=800, y=800) */}
            {nodes.map((node) => {
              if (node.id === "node-center-insight") return null;

              // Center coordinates of nodes
              const fromX = 800 + 80;
              const fromY = 800 + 80;

              // Node sizes vary slightly
              let nodeWidth = 140;
              let nodeHeight = 140;
              if (node.type === "learning") { nodeWidth = 110; nodeHeight = 110; }
              if (node.type === "calendar") { nodeWidth = 176; nodeHeight = 96; }

              const toX = node.x + (nodeWidth / 2);
              const toY = node.y + (nodeHeight / 2);

              const dx = toX - fromX;
              const cx1 = fromX + dx * 0.4;
              const cy1 = fromY;
              const cx2 = fromX + dx * 0.6;
              const cy2 = toY;

              const pathData = `M ${fromX} ${fromY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toX} ${toY}`;

              return (
                <g key={`link-${node.id}`}>
                  {/* Background path line */}
                  <path 
                    d={pathData} 
                    fill="none" 
                    stroke="rgba(30, 41, 59, 0.4)" 
                    strokeWidth="2" 
                  />
                  {/* Glowing signal animation */}
                  <path 
                    d={pathData} 
                    fill="none" 
                    stroke="url(#grad-pulse)" 
                    strokeWidth="1.5" 
                    className="synapse-path"
                    style={{
                      opacity: selectedNode?.id === node.id ? 0.9 : 0.35,
                      filter: selectedNode?.id === node.id ? "drop-shadow(0 0 4px #06b6d4)" : "none"
                    }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Render individual dynamic nodes */}
          {nodes.map((node) => (
            <div key={node.id}>
              <RenderCanvasNode 
                node={node} 
                isActive={selectedNode?.id === node.id} 
                onClick={() => setSelectedNode(node)} 
              />
            </div>
          ))}
        </InteractiveCanvas>

        {/* Selected Node Detailed Inspector Sidebar Overlay */}
        {selectedNode && (
          <div className="absolute top-4 right-4 bottom-4 w-80 bg-[#070b13]/90 backdrop-blur-xl border border-[#1e293b]/70 rounded-2xl p-5 shadow-2xl flex flex-col justify-between z-20">
            <div>
              <div className="flex justify-between items-start pb-3 border-b border-slate-800/80 mb-4">
                <div>
                  <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                    Node Inspector
                  </span>
                  <h3 className="text-xs font-bold text-white leading-relaxed mt-0.5">{selectedNode.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedNode(null)} 
                  className="p-1 text-slate-500 hover:text-slate-200 rounded-lg hover:bg-slate-900 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Node Custom Inspections depending on Node type */}
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase">Node Classification</span>
                  <p className="text-slate-200 font-semibold mt-0.5 uppercase tracking-wide">{selectedNode.type} NODE</p>
                </div>

                {/* Task Node specific metrics */}
                {selectedNode.type === "task" && (
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase block mb-1">Status Control</span>
                      <button 
                        onClick={() => onToggleTaskStatus(selectedNode.data.id)}
                        className={`w-full py-2 border rounded-xl font-bold flex items-center justify-center gap-1.5 transition ${
                          selectedNode.data.status === "completed" 
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                            : "bg-slate-900 border-slate-800 text-slate-350 hover:text-slate-200"
                        }`}
                      >
                        {selectedNode.data.status === "completed" ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Checked Complete
                          </>
                        ) : (
                          "Mark Task Completed"
                        )}
                      </button>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 font-mono uppercase block mb-1">Subtask Checklist</span>
                      <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                        {selectedNode.data.subtasks.map((sub: any) => (
                          <div key={sub.id} className="p-2 bg-slate-950/60 border border-slate-900 rounded-lg flex items-center gap-2">
                            <div className="w-3.5 h-3.5 rounded border border-slate-800 flex items-center justify-center text-emerald-400">
                              {sub.done && <Check className="w-2.5 h-2.5" />}
                            </div>
                            <span className="text-[10px] text-slate-300 font-medium line-clamp-1">{sub.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Central AI Insight Node specific controls */}
                {selectedNode.type === "insight" && (
                  <div className="space-y-4">
                    <div className="p-3 bg-indigo-950/15 border border-indigo-900/30 rounded-xl text-[11px] text-slate-300 leading-relaxed font-mono">
                      <span className="text-indigo-400 font-black">AI ASSISTANT:</span><br />
                      This is the main assistant. Add tasks using voice or text.
                    </div>
                    {/* Compact Capture integrated inside Node */}
                    <SmartCapture onTaskCaptured={onTaskCaptured} isLoading={false} />
                    <VoiceCopilot tasks={tasks} currentTime={currentTime} onVoiceAction={onVoiceAction} />
                  </div>
                )}

                {/* Goal Node */}
                {selectedNode.type === "goal" && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Goal Progression</span>
                    <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl">
                      <div className="flex justify-between items-center text-[11px] font-medium text-slate-300 mb-1">
                        <span>Milestone Progress</span>
                        <span>{selectedNode.data.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${selectedNode.data.progress}%` }} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Habit Node specific flame streaks */}
                {selectedNode.type === "habit" && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Streak Tracker</span>
                    <button 
                      onClick={() => onToggleHabit(selectedNode.data.id)}
                      className="w-full p-3 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/25 rounded-xl flex items-center justify-between transition cursor-pointer"
                    >
                      <span className="text-rose-400 font-bold">Current Streak: {selectedNode.data.streak} Days 🔥</span>
                      <span className="text-[9px] bg-rose-950/45 px-2 py-0.5 rounded font-mono text-rose-450 border border-rose-900/20 uppercase font-bold">Complete</span>
                    </button>
                  </div>
                )}

                {/* Calendar Node */}
                {selectedNode.type === "calendar" && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 font-mono uppercase">Timeline Reason</span>
                    <p className="text-slate-300 italic p-3 bg-slate-950 border border-slate-900 rounded-xl leading-relaxed">
                      "{selectedNode.data.reason}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 text-[10px] text-slate-500 flex justify-between font-mono">
              <span>Position: X={selectedNode.x}, Y={selectedNode.y}</span>
              <span>NODE ID: {selectedNode.id.substring(0, 12)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Add Custom Node Overlay Modal */}
      {showAddNode && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#070b13] border border-[#1e293b]/70 rounded-2xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowAddNode(false)}
              className="absolute top-4 right-4 p-1 text-slate-500 hover:text-slate-200 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-white text-sm mb-4">Create Node</h3>

            <form onSubmit={handleCreateNode} className="space-y-4">
              <div>
                <label className="text-[9px] font-mono text-slate-550 uppercase tracking-widest block mb-1">Node Title</label>
                <input
                  type="text"
                  required
                  placeholder="LeetCode recursion tree..."
                  value={newNodeTitle}
                  onChange={(e) => setNewNodeTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-slate-550 uppercase tracking-widest block mb-1">Node Type</label>
                <select
                  value={newNodeType}
                  onChange={(e) => setNewNodeType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-lg text-slate-200 focus:outline-none text-xs"
                >
                  <option value="goal">Goal Node</option>
                  <option value="task">Task Node</option>
                  <option value="learning">Learning Node</option>
                  <option value="knowledge">Knowledge Node</option>
                  <option value="project">Project Node</option>
                  <option value="habit">Habit Node</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-extrabold text-xs rounded-lg transition shadow-lg shadow-cyan-500/10 cursor-pointer"
              >
                Create Node
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
