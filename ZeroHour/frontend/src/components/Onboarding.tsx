import React, { useState, useEffect } from "react";
import { Sparkles, BrainCircuit, ShieldCheck, Zap, Activity } from "lucide-react";

interface OnboardingProps {
  initialName: string;
  onComplete: (profile: { name: string; focus: string; peakHours: string }) => void;
}

export default function Onboarding({ initialName, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1); // 1: Boot initialization, 2: Questions, 3: Synaptic mapping
  const [bootProgress, setBootProgress] = useState(0);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStatusText, setSyncStatusText] = useState("Mapping cognitive lobes...");

  // User input answers
  const [name, setName] = useState(initialName || "");
  const [focus, setFocus] = useState("Software Engineering");
  const [peakHours, setPeakHours] = useState("Morning (8 AM - 12 PM)");

  // Step 1: Boot loader
  useEffect(() => {
    if (step !== 1) return;
    const interval = setInterval(() => {
      setBootProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setStep(2), 500);
          return 100;
        }
        return prev + Math.floor(Math.random() * 8) + 4;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [step]);

  // Step 3: Synapse setup logs
  useEffect(() => {
    if (step !== 3) return;

    const statuses = [
      "Mapping cognitive lobes...",
      "Configuring Eisenhower priority engine...",
      "Calibrating voice co-pilot frequency...",
      "Securing safety buffers for crisis modules...",
      "Synchronizing semantic memory nodes...",
      "OS fully aligned! Booting dashboard..."
    ];

    let currentLogIdx = 0;

    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete({ name, focus, peakHours });
          }, 800);
          return 100;
        }

        const nextProg = prev + Math.floor(Math.random() * 6) + 3;
        const index = Math.min(statuses.length - 1, Math.floor((nextProg / 100) * statuses.length));
        if (index !== currentLogIdx) {
          currentLogIdx = index;
          setSyncStatusText(statuses[index]);
        }
        return nextProg;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [step, onComplete, name, focus, peakHours]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#04060a] flex items-center justify-center p-6 select-none">
      
      {/* Background visual graphics */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 blur-[140px] rounded-full pointer-events-none" />

      {step === 1 && (
        <div className="w-full max-w-md text-center flex flex-col items-center">
          <BrainCircuit className="w-16 h-16 text-cyan-400 animate-pulse mb-6" />
          <h2 className="text-xl font-bold tracking-tight text-white mb-2">
            Initializing ZeroHour Cognitive OS
          </h2>
          <p className="text-xs text-slate-500 font-mono tracking-wider uppercase mb-8">
            Securing Sandbox Kernel Link...
          </p>

          <div className="w-full h-1.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden mb-3">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-150"
              style={{ width: `${Math.min(100, bootProgress)}%` }}
            />
          </div>

          <div className="flex justify-between w-full text-[10px] font-mono text-slate-500">
            <span>ALIGNING SYNAPSE GRID</span>
            <span>{Math.min(100, bootProgress)}%</span>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="w-full max-w-lg bg-[#070b13]/65 border border-[#1e293b]/70 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative">
          <div className="flex items-center gap-3 pb-4 border-b border-[#1e293b]/50 mb-6">
            <div className="p-2.5 bg-cyan-950/45 border border-cyan-850/40 rounded-xl">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Cognitive Profile Setup</h3>
              <p className="text-xs text-slate-400">Configure your personal AI second-brain workspace options.</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">Cognitive Node Owner Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">Domain Focus Area</label>
              <select
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#05080e] border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none rounded-xl text-slate-100 text-sm"
              >
                <option value="Software Engineering">Software Engineering & Architecture</option>
                <option value="Academic Research">Academic Research & ML</option>
                <option value="Product Design">Product & UI Design</option>
                <option value="Creative Writing">Creative Writing & Content</option>
                <option value="Business Management">Business Management & Strategy</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">Peak Cognitive Focus Phase</label>
              <select
                value={peakHours}
                onChange={(e) => setPeakHours(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#05080e] border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none rounded-xl text-slate-100 text-sm"
              >
                <option value="Morning (8 AM - 12 PM)">Morning Phase (8 AM - 12 PM)</option>
                <option value="Afternoon (1 PM - 5 PM)">Afternoon Recess (1 PM - 5 PM)</option>
                <option value="Evening (6 PM - 10 PM)">Evening Peak (6 PM - 10 PM)</option>
                <option value="Night Owl (11 PM - 3 AM)">Night Owl Phase (11 PM - 3 AM)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-black font-extrabold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/10 mt-8"
            >
              <ShieldCheck className="w-4.5 h-4.5" /> Initialize Synapses
            </button>
          </form>
        </div>
      )}

      {step === 3 && (
        <div className="w-full max-w-md text-center flex flex-col items-center">
          <Activity className="w-16 h-16 text-cyan-400 animate-spin mb-6" style={{ animationDuration: "3s" }} />
          <h2 className="text-xl font-bold tracking-tight text-white mb-2">
            Mapping Core Constellation
          </h2>
          <p className="text-xs text-slate-400 font-mono tracking-wider mb-8">
            {syncStatusText}
          </p>

          <div className="w-full h-1.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden mb-3">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-150"
              style={{ width: `${Math.min(100, syncProgress)}%` }}
            />
          </div>

          <div className="flex justify-between w-full text-[10px] font-mono text-slate-500">
            <span>MEMALIGN SYNC</span>
            <span>{Math.min(100, syncProgress)}%</span>
          </div>
        </div>
      )}

    </div>
  );
}
