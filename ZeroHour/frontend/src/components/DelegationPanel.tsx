import React, { useState, useEffect } from "react";
import { authedFetch } from "../utils/api";
import { Users, Send, Copy, Check, Loader2, RefreshCw, Layers, Sparkles } from "lucide-react";
import { Task, Subtask, DelegationDraft } from "../types";

interface DelegationPanelProps {
  tasks: Task[];
  onSetDelegated: (taskId: string, subtaskId: string | null, delegatedTarget: string) => void;
}

export default function DelegationPanel({ tasks, onSetDelegated }: DelegationPanelProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [selectedSubtaskId, setSelectedSubtaskId] = useState<string>("");
  const [customRecipient, setCustomRecipient] = useState<string>("");
  const [selectedChannel, setSelectedChannel] = useState<"email" | "slack" | "teams">("slack");
  const [draft, setDraft] = useState<DelegationDraft | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [activeTab, setActiveTab] = useState<"draft" | "sent">("draft");

  // Get current active tasks that are pending or in-progress
  const activeTasks = tasks.filter((t) => t.status !== "completed");
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;
  const selectedSubtask = selectedTask?.subtasks.find((s) => s.id === selectedSubtaskId) || null;

  // Set initial selected task if exists
  useEffect(() => {
    if (activeTasks.length > 0 && !selectedTaskId) {
      setSelectedTaskId(activeTasks[0].id);
    }
  }, [tasks]);

  // Clear subtask selection when task changes
  useEffect(() => {
    setSelectedSubtaskId("");
    setDraft(null);
    setIsSent(false);
  }, [selectedTaskId]);

  const handleFetchDraft = async () => {
    if (!selectedTaskId) return;

    setIsLoading(true);
    setIsSent(false);
    setDraft(null);

    try {
      const response = await authedFetch("/api/gemini/delegate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: selectedTask,
          subtask: selectedSubtask,
          recipient: customRecipient,
          currentTime: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact AI delegation broker");
      }

      const result = await response.json();
      setDraft({
        taskId: selectedTaskId,
        subtaskId: selectedSubtaskId || undefined,
        recipient: result.draftMessage.recipient,
        suggestedRecipients: result.suggestedRecipients || [],
        message: result.draftMessage.message,
        subject: result.draftMessage.subject,
        channel: result.draftMessage.channel
      });

      if (!customRecipient) {
        setCustomRecipient(result.draftMessage.recipient);
      }
    } catch (err) {
      console.error(err);
      // Fallback draft values
      const draftTarget = customRecipient || "Alex (Lead Developer)";
      setDraft({
        taskId: selectedTaskId,
        subtaskId: selectedSubtaskId || undefined,
        recipient: draftTarget,
        suggestedRecipients: ["Alex (Lead Developer)", "Taylor (QA Engineer)", "Sam (Research Partner)"],
        message: `Hi ${draftTarget},\n\nI hope you are doing well. I am currently reaching my focus safety bandwidth limit on our project. Could you help me take ownership of "${
          selectedSubtask ? selectedSubtask.title : selectedTask?.title
        }"? It is scheduled for review soon. Let me know if you are able to take this on!\n\nBest,`,
        subject: `Delegation Request: ${selectedSubtask ? selectedSubtask.title : selectedTask?.title}`,
        channel: "slack"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = () => {
    if (!draft) return;
    navigator.clipboard.writeText(draft.message);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSimulateSend = () => {
    if (!draft || !selectedTaskId) return;

    // Apply delegation save on parent callback state
    onSetDelegated(selectedTaskId, selectedSubtaskId || null, draft.recipient);
    setIsSent(true);
    setActiveTab("sent");

    // Automatically trigger visual alert notification
    alert(`Success! Simulated delegation request message sent to ${draft.recipient} via ${draft.channel.toUpperCase()}.`);
  };

  return (
    <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 flex flex-col h-full relative overflow-hidden shadow-xl" id="delegation-panel">
      <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/5 blur-3xl rounded-full" />
      
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-950/40 border border-cyan-800/30 rounded-lg">
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">Delegation Hub</label>
            <span className="text-[11px] text-slate-300">Intelligent Work Hand-offs</span>
          </div>
        </div>
        <span className="text-[9px] font-mono bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/20 uppercase tracking-widest font-semibold flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5" /> Contextual routing
        </span>
      </div>

      <div className="space-y-3.5 flex-grow">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Target Task Select */}
          <div>
            <label className="text-[10px] text-slate-400 font-semibold mb-1 block">Parent Task Context</label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full bg-[#0A0E14] border border-slate-800/80 hover:border-slate-800 focus:border-cyan-500 focus:outline-none p-2 rounded-xl text-xs text-slate-200 transition"
            >
              <option value="" disabled>Select active task...</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          {/* Target Subtask Optional Select */}
          <div>
            <label className="text-[10px] text-slate-400 font-semibold mb-1 block">Subtask Layer (Optional)</label>
            <select
              value={selectedSubtaskId}
              onChange={(e) => setSelectedSubtaskId(e.target.value)}
              disabled={!selectedTaskId || !selectedTask?.subtasks?.length}
              className="w-full bg-[#0A0E14] border border-slate-800/80 hover:border-slate-800 focus:border-cyan-500 focus:outline-none p-2 rounded-xl text-xs text-slate-200 transition disabled:opacity-40"
            >
              <option value="">Delegate Entire Task</option>
              {selectedTask?.subtasks.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom Recipient entry or suggest tool */}
        <div>
          <label className="text-[10px] text-slate-400 font-semibold mb-1 block">Designate Target Recipient</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Alex (Frontend Dev), or leave blank for AI recommendation..."
              value={customRecipient}
              onChange={(e) => setCustomRecipient(e.target.value)}
              className="flex-grow bg-[#0A0E14] border border-slate-800 focus:border-cyan-500 focus:outline-none py-2 px-3 rounded-xl text-xs text-slate-200 placeholder:text-slate-600 transition"
            />
            <button
              onClick={handleFetchDraft}
              disabled={isLoading || !selectedTaskId}
              className="bg-cyan-500 hover:bg-cyan-600 font-extrabold text-black text-xs px-4 rounded-xl flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition shadow-lg shadow-cyan-500/15"
            >
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              {draft ? "Redraft" : "Draft"}
            </button>
          </div>
        </div>

        {/* Suggested Recipients Chips */}
        {draft?.suggestedRecipients && draft.suggestedRecipients.length > 0 && (
          <div>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-1 font-mono">Suggested counterparts:</span>
            <div className="flex flex-wrap gap-1.5">
              {draft.suggestedRecipients.map((rec, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setCustomRecipient(rec);
                    if (draft) {
                      setDraft({ ...draft, recipient: rec });
                    }
                  }}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border transition ${
                    customRecipient === rec 
                      ? "bg-cyan-500/10 border-cyan-400 text-cyan-400 font-semibold"
                      : "bg-[#0A0E14]/85 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  {rec}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Draft Display Area */}
        {draft && (
          <div className="bg-[#0A0E14]/75 p-3.5 border border-slate-800 rounded-xl flex flex-col justify-between min-h-[160px]">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[9px] text-cyan-400 uppercase font-mono font-bold flex items-center gap-1">
                <Layers className="w-3 h-3" /> Auto Draft: {draft.channel.toUpperCase()} message
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyMessage}
                  className="p-1 hover:bg-slate-850 text-slate-500 hover:text-slate-200 rounded transition"
                  title="Copy to Clipboard"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Editable Content */}
            <textarea
              className="w-full bg-transparent text-slate-200 text-xs font-mono leading-relaxed h-[100px] border-none focus:ring-0 focus:outline-none resize-none overflow-y-auto"
              value={draft.message}
              onChange={(e) => setDraft({ ...draft, message: e.target.value })}
            />

            <div className="mt-2.5 pt-2 border-t border-slate-900/80 flex justify-between items-center">
              <span className="text-[9px] text-slate-500 font-mono">Channel: {draft.channel} | To: {draft.recipient}</span>
              <button
                onClick={handleSimulateSend}
                className="text-[10px] font-bold text-cyan-400 bg-cyan-500/15 border border-cyan-500/35 px-3 py-1 rounded-lg hover:bg-cyan-500 hover:text-[#080c14] transition cursor-pointer flex items-center gap-1"
              >
                <Send className="w-3 h-3" /> Approve & Simulate Send
              </button>
            </div>
          </div>
        )}

        {isSent && (
          <div className="text-xs bg-emerald-950/20 border border-emerald-900/40 text-emerald-400 p-3 rounded-xl animate-soft-pulse flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Success! task block updated. Simulated delegating email/slack notifications dispatched safely.</span>
          </div>
        )}
      </div>
    </div>
  );
}
