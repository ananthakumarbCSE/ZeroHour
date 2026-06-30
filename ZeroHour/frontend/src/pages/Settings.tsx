import React, { useState, useEffect } from "react";
import { Brain, Trash2, Check, Loader2 } from "lucide-react";
import { api } from "../utils/api";

export default function Settings() {
  const [aiTone, setAiTone] = useState("analytical");
  const [isLoading, setIsLoading] = useState(true);
  
  // Notification flags
  const [enableNudges, setEnableNudges] = useState(true);
  const [enableCrisis, setEnableCrisis] = useState(true);
  
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.me()
      .then(user => {
        setAiTone(user.aiTone || "analytical");
      })
      .catch(err => {
        console.error("Failed to load user settings:", err);
        setError("Failed to fetch settings from cloud database.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.saveSettings(aiTone);
      localStorage.setItem("zerohour_ai_tone", aiTone);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to sync settings.");
    }
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to initialize database wipe? This resets all task checkpoints.")) {
      localStorage.clear();
      alert("Local registry reset successfully. Reloading workspace...");
      window.location.reload();
    }
  };

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            System Preferences
          </h2>
          <p className="text-xs text-slate-500">Manage API integrations, notification profiles, and memory cores.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Column: API & Tone Setup (cols 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          <form onSubmit={handleSave} className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg space-y-5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">AI Core Integration</span>
            
            {saved && (
              <div className="text-xs text-emerald-450 bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-xl flex items-center gap-2 font-medium">
                <Check className="w-4 h-4" /> System registry changes successfully synced.
              </div>
            )}

            {error && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 p-3 rounded-xl font-medium font-mono">
                {error}
              </div>
            )}

            {isLoading && (
              <div className="text-xs text-cyan-400 flex items-center gap-2 font-medium">
                <Loader2 className="w-4 h-4 animate-spin" /> Fetching cloud configurations...
              </div>
            )}

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">AI Companion Tone Profile</label>
              <div className="relative">
                <Brain className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-[#05080e] border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none rounded-xl text-slate-100 text-xs"
                >
                  <option value="analytical">Concise & Analytical Co-Pilot</option>
                  <option value="supportive">Encouraging & Empathetic Facilitator</option>
                  <option value="demanding">Aggressive Deadline-Focus Officer</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-black rounded-xl cursor-pointer transition shadow-lg shadow-cyan-500/10"
            >
              Sync System Changes
            </button>
          </form>

          {/* Danger zone card */}
          <div className="bg-[#0c1322] border border-rose-900/20 rounded-3xl p-5 shadow-lg space-y-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 font-mono block">OS Memory De-allocation</span>
            <p className="text-xs text-slate-400 leading-normal">
              Warning: Resetting local registry drops all active task checkpoints, calendars, and consistency metrics permanently.
            </p>
            <button 
              onClick={handleResetData}
              className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-455 hover:text-rose-350 border border-rose-500/25 text-xs font-bold rounded-xl cursor-pointer transition flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" /> Wipe Local Cache
            </button>
          </div>

        </div>

        {/* Right Column: Notifications & Toggle options (cols 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg space-y-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-2">Notification Profiles</span>
            
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableNudges}
                  onChange={(e) => setEnableNudges(e.target.checked)}
                  className="rounded border-[#1e293b] text-cyan-500 focus:ring-0 focus:ring-offset-0 bg-[#05080e] w-4 h-4 mt-0.5 shrink-0"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Proactive Suggestions</span>
                  <span className="text-[10.5px] text-slate-500 mt-0.5 block leading-normal">Receive context-aware warnings when nearing important deadlines.</span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableCrisis}
                  onChange={(e) => setEnableCrisis(e.target.checked)}
                  className="rounded border-[#1e293b] text-cyan-500 focus:ring-0 focus:ring-offset-0 bg-[#05080e] w-4 h-4 mt-0.5 shrink-0"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Crisis Shift Alerts</span>
                  <span className="text-[10.5px] text-slate-500 mt-0.5 block leading-normal">Trigger automatic timeline block shifts when efforts exceed safety margins.</span>
                </div>
              </label>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
