import React from "react";
import { BarChart2, Brain, Zap, Clock, TrendingUp, CheckSquare, Target } from "lucide-react";

export default function Analytics() {
  const skills = [
    { name: "Supervised Learning", level: 85, color: "bg-cyan-500" },
    { name: "Deep Neural Networks", level: 60, color: "bg-indigo-500" },
    { name: "UI Design & OS Layouts", level: 75, color: "bg-pink-500" },
    { name: "Time Management", level: 90, color: "bg-emerald-500" }
  ];

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Cognitive Analytics
          </h2>
          <p className="text-xs text-slate-500">Inspect focus cycles, milestone progression rates, and skill alignment indicators.</p>
        </div>
      </div>

      {/* Overview Cards (Fluid asymmetric hierarchy) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Total Focus */}
        <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-cyan-950 border border-cyan-900/35 rounded-2xl shrink-0 text-cyan-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Total Focus Time</span>
            <span className="text-2xl font-bold text-slate-100 font-mono tracking-tight block mt-0.5">24.5 Hours</span>
            <span className="text-[9px] font-mono text-emerald-400 mt-1 block">▲ 12% increase from last cycle</span>
          </div>
        </div>

        {/* Card 2: Goal Progress */}
        <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-emerald-950 border border-emerald-900/35 rounded-2xl shrink-0 text-emerald-400">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Goal Completion Rate</span>
            <span className="text-2xl font-bold text-slate-100 font-mono tracking-tight block mt-0.5">74%</span>
            <span className="text-[9px] font-mono text-emerald-400 mt-1 block">▲ 4 focus milestones resolved today</span>
          </div>
        </div>

        {/* Card 3: Energy Peak */}
        <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-indigo-950 border border-indigo-900/35 rounded-2xl shrink-0 text-indigo-400">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Peak Cognitive Phase</span>
            <span className="text-2xl font-bold text-slate-100 font-mono tracking-tight block mt-0.5">Morning (9 AM)</span>
            <span className="text-[9px] font-mono text-cyan-400 mt-1 block">Optimal focus alignment verified</span>
          </div>
        </div>

      </div>

      {/* Deep Graphs split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Side: Skills & Progression (cols 7) */}
        <div className="lg:col-span-7 bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">Second Brain Skill Tree</span>
          
          <div className="space-y-4 py-2">
            {skills.map(s => (
              <div key={s.name} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-350">
                  <span>{s.name}</span>
                  <span className="font-mono text-slate-400">{s.level}% Level</span>
                </div>
                <div className="w-full h-2 bg-slate-950 border border-slate-900/50 rounded-full overflow-hidden">
                  <div className={`h-full ${s.color} transition-all duration-500`} style={{ width: `${s.level}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-[#05080e]/60 border border-slate-900 rounded-2xl flex items-start gap-3">
            <Brain className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
              <strong>Cognitive Analysis:</strong> Deep Neural Network mapping shows a 25% efficiency gap. AI recommends blocking three 45-minute deep focus sessions in the upcoming afternoon recurrence.
            </p>
          </div>
        </div>

        {/* Right Side: Focus Cycles Chart (cols 5) */}
        <div className="lg:col-span-5 bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-6">Daily Focus Distribution</span>
          
          {/* Asymmetrical Custom SVG Chart */}
          <div className="flex-grow flex items-center justify-center p-4">
            <svg viewBox="0 0 200 100" className="w-full h-44 overflow-visible">
              {/* Grid Lines */}
              <line x1="0" y1="80" x2="200" y2="80" stroke="rgba(30,41,59,0.3)" strokeWidth="1" />
              <line x1="0" y1="40" x2="200" y2="40" stroke="rgba(30,41,59,0.15)" strokeWidth="1" />

              {/* Area Under Curve */}
              <path 
                d="M 0 80 Q 30 20, 60 70 T 120 15 T 180 60 T 200 80 Z" 
                fill="url(#grad-area)" 
                stroke="none" 
              />
              
              {/* Curve Line */}
              <path 
                d="M 0 80 Q 30 20, 60 70 T 120 15 T 180 60 T 200 80" 
                fill="none" 
                stroke="#06b6d4" 
                strokeWidth="2.5" 
                filter="drop-shadow(0 0 4px rgba(6,182,212,0.4))"
              />

              {/* Linear Gradient for Area */}
              <defs>
                <linearGradient id="grad-area" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Data points */}
              <circle cx="30" cy="27" r="3.5" fill="#080c14" stroke="#06b6d4" strokeWidth="2" />
              <circle cx="120" cy="15" r="3.5" fill="#080c14" stroke="#8b5cf6" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex justify-between text-[9px] font-mono text-slate-500 pt-4 border-t border-[#1e293b]/25">
            <span>09:00 (START)</span>
            <span>15:00 (PEAK)</span>
            <span>21:00 (END)</span>
          </div>
        </div>

      </div>

    </div>
  );
}
