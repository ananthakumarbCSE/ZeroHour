import React, { useState } from "react";
import { 
  Home, 
  Layers, 
  Target, 
  CheckSquare, 
  Calendar, 
  BookOpen, 
  BarChart2, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  BrainCircuit
} from "lucide-react";
import { useRouter } from "../utils/Router";

export default function Sidebar({ username, onLogout }: { username: string; onLogout: () => void }) {
  const { currentPath, navigate } = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { name: "Home", path: "/home", icon: Home },
    { name: "Workspace", path: "/workspace", icon: BrainCircuit },
    { name: "Goals", path: "/goals", icon: Target },
    { name: "Tasks", path: "/tasks", icon: CheckSquare },
    { name: "Calendar", path: "/calendar", icon: Calendar },
    { name: "Knowledge Hub", path: "/knowledge", icon: BookOpen },
    { name: "Analytics", path: "/analytics", icon: BarChart2 },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <aside 
      className={`bg-[#070b13]/85 border-r border-[#1e293b]/60 backdrop-blur-md flex flex-col justify-between transition-all duration-350 ease-in-out relative z-30 shrink-0 h-screen ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Collapse Trigger Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-slate-900 border border-[#1e293b] text-cyan-400 hover:text-cyan-300 flex items-center justify-center cursor-pointer transition shadow-md shadow-cyan-950/20"
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Header section */}
      <div className="p-4 border-b border-[#1e293b]/55 flex items-center gap-3">
        <div 
          onClick={() => navigate("/home")}
          className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center font-black text-black shadow-lg shadow-cyan-500/20 shrink-0 cursor-pointer hover:scale-105 transition-transform"
        >
          0H
        </div>
        {!isCollapsed && (
          <div className="flex flex-col cursor-pointer" onClick={() => navigate("/home")}>
            <span className="font-bold text-sm tracking-tight text-white leading-tight">ZeroHour</span>
            <span className="text-[9px] text-cyan-400 font-mono tracking-wider">AI COGNITIVE OS</span>
          </div>
        )}
      </div>

      {/* Navigation menu list */}
      <nav className="flex-grow py-6 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = currentPath === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                isActive 
                  ? "bg-gradient-to-r from-cyan-500/15 to-indigo-500/5 border border-cyan-500/35 text-cyan-400 font-bold" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-[#161B22]/40 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
              {!isCollapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      {/* User profile / Logout footer */}
      <div className="p-3 border-t border-[#1e293b]/55 flex flex-col gap-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-slate-900/30 border border-[#1e293b]/25">
          <div className="w-7 h-7 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0">
            {username ? username[0].toUpperCase() : "U"}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 flex-grow">
              <span className="text-[11px] font-semibold text-slate-200 truncate">{username || "User"}</span>
              <span className="text-[8px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" /> Active sync
              </span>
            </div>
          )}
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer transition"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Shutdown OS</span>}
        </button>
      </div>
    </aside>
  );
}
