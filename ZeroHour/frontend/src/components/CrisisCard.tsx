import React, { useState, useEffect } from "react";
import { authedFetch } from "../utils/api";
import { AlertTriangle, Copy, Check, RefreshCw, Send, Edit, Loader2 } from "lucide-react";
import { Task, CrisisActionPlan } from "../types";
import { getCountdownString } from "../utils/helpers";

interface CrisisCardProps {
  tasks: Task[];
  onApplyEmergencyShift: (taskId: string, recoveryPlan: string[]) => void;
}

export default function CrisisCard({ tasks, onApplyEmergencyShift }: CrisisCardProps) {
  const [atRiskTasks, setAtRiskTasks] = useState<Task[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [plan, setPlan] = useState<CrisisActionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editingMessage, setEditingMessage] = useState(false);
  const [customDraft, setCustomDraft] = useState("");

  // Determine at risk tasks
  useEffect(() => {
    const list = tasks.filter((t) => t.status !== "completed" && t.riskLevel === "at_risk");
    setAtRiskTasks(list);
    if (list.length > 0) {
      if (!activeTask || !list.find((t) => t.id === activeTask.id)) {
        setActiveTask(list[0]);
      }
    } else {
      setActiveTask(null);
      setPlan(null);
    }
  }, [tasks]);

  // Request recovery plan for the active at-risk task from Gemini
  useEffect(() => {
    if (activeTask) {
      fetchRecoveryAction(activeTask);
    }
  }, [activeTask]);

  const fetchRecoveryAction = async (task: Task) => {
    setLoading(true);
    try {
      const countdown = getCountdownString(task.deadline);
      const res = await authedFetch("/api/gemini/crisis-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task,
          timeRemainingStr: countdown.text,
          estimatedRemainingStr: `${task.estimatedEffortMinutes} minutes required`
        })
      });

      if (!res.ok) {
        throw new Error("Unable to establish communication with restoration team");
      }

      const result = await res.json();
      setPlan({
        taskId: task.id,
        isTriggered: true,
        recoveryPlan: result.recoveryPlan || [],
        draftMessage: result.draftMessage || {
          channel: "email",
          recipient: "Supervisor",
          subject: "Extension Query",
          message: ""
        }
      });
      setCustomDraft(result.draftMessage?.message || "");
    } catch (err) {
      console.error(err);
      // Fallback fallback recovery values
      setPlan({
        taskId: task.id,
        isTriggered: true,
        recoveryPlan: [
          "Simplify layout - strip premium styling components",
          "Focus entirely on logic flow over extensive testing",
          "Draft bulleted structure for submission"
        ],
        draftMessage: {
          channel: "email",
          recipient: "Course Professor",
          subject: `Urgent: Deadline Extension request for ${task.title}`,
          message: `Dear Professor,\n\nI am currently completing the required classifications for "${task.title}". Due to unpredicted model convergence times, I would appreciate an additional safety margin of 4 hours to consolidate my plots correctly.\n\nRespectfully,\nStudent`
        }
      });
      setCustomDraft(`Dear Professor,\n\nI am currently completing the required classifications for "${task.title}". Due to unpredicted model convergence times, I would appreciate an additional safety margin of 4 hours to consolidate my plots correctly.\n\nRespectfully,\nStudent`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(customDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyRecoveryShift = () => {
    if (plan && activeTask) {
      onApplyEmergencyShift(activeTask.id, plan.recoveryPlan);
    }
  };

  if (!activeTask || !plan) {
    return (
      <div className="bg-[#1C1F2B]/10 border border-slate-800/40 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center items-center text-center h-full min-h-[170px]" id="crisis-card">
        <p className="text-slate-500 text-xs font-medium font-mono uppercase tracking-wider mb-1">Crisis Monitor is Idle</p>
        <p className="text-slate-600 text-[10px]">ZeroHour continuously scans for deadlines vs effort. App looks fully protected.</p>
      </div>
    );
  }

  return (
    <div className="bg-amber-500/10 rounded-2xl border border-amber-500/30 p-5 relative overflow-hidden h-full" id="crisis-card">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-2xl rounded-full" />
      
      <div className="flex gap-4">
        <div className="bg-amber-500 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.25)] animate-soft-pulse mt-0.5">
          <AlertTriangle className="w-5 h-5 text-black" />
        </div>

        <div className="flex-grow">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-1 pb-2 border-b border-amber-500/20 mb-3">
            <div>
              <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                CRISIS MODE ACTIVE
              </h3>
              <p className="text-xs text-slate-200 font-semibold line-clamp-1">{activeTask.title}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-amber-500 font-mono font-bold block bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                At Risk: Safety Margin &lt; 1.25x
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Checklist Recovery Plan */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">Crisis Checklist</span>
                <button 
                  onClick={applyRecoveryShift}
                  className="text-[9px] bg-amber-500 hover:bg-amber-600 text-black font-extrabold px-2.5 py-1 rounded transition flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-2.5 h-2.5" /> Shift Blocks
                </button>
              </div>

              {loading ? (
                <div className="h-28 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                  Generating restoration scheme...
                </div>
              ) : (
                <div className="space-y-1.5 h-[130px] overflow-y-auto pr-1">
                  {plan.recoveryPlan.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-[#0A0E14]/70 p-2 rounded border border-slate-900">
                      <span className="w-4 h-4 mt-0.5 text-[10px] bg-amber-500/15 text-amber-500 flex items-center justify-center rounded-full font-mono font-black shrink-0 border border-amber-500/20">
                        {idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-200 font-medium">{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DRAFT COMMUNICATION BOX */}
            <div className="flex flex-col justify-between">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                  Autodraft: {plan.draftMessage.channel.toUpperCase()}
                </span>
                <div className="flex gap-1.5">
                  <button 
                    onClick={() => setEditingMessage(!editingMessage)} 
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded transition"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={handleCopy} 
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded transition flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="bg-[#0A0E14]/80 p-2.5 rounded-lg border border-slate-900 flex-grow flex flex-col justify-between">
                {editingMessage ? (
                  <textarea
                    rows={4}
                    value={customDraft}
                    onChange={(e) => setCustomDraft(e.target.value)}
                    className="w-full bg-[#05080e] text-slate-100 text-[10px] font-mono leading-relaxed p-1.5 focus:outline-none resize-none h-[100px] border border-amber-500/25 rounded"
                  />
                ) : (
                  <p className="text-[10px] text-slate-300 italic font-mono leading-relaxed line-clamp-5 select-text h-[100px] overflow-y-auto whitespace-pre-wrap">
                    {customDraft}
                  </p>
                )}

                <div className="mt-2 pt-1 border-t border-slate-900 flex justify-between items-center">
                  <span className="text-[9px] text-slate-500 uppercase font-mono">Recipient: {plan.draftMessage.recipient}</span>
                  <button 
                    onClick={handleCopy}
                    className="text-[9px] font-black text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/30 hover:bg-amber-500 hover:text-black transition cursor-pointer"
                  >
                    {copied ? "Copied" : "Looks good, copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-3 pt-2.5 border-t border-amber-500/10 text-[10px] text-slate-400 leading-relaxed font-mono">
            <span><strong>Target:</strong> {plan.draftMessage.recipient}</span>
            <span><strong>Safety Window:</strong> Critical Buffer Limit Reached</span>
          </div>

        </div>
      </div>
    </div>
  );
}
