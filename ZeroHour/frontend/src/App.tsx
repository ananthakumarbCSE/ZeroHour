import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Clock, 
  Loader2
} from "lucide-react";
import { Task, ScheduleBlock, Habit } from "./types";
import { 
  INITIAL_TASKS, 
  INITIAL_HABITS, 
  INITIAL_SCHEDULE, 
  evaluateRisk, 
  generateICS 
} from "./utils/helpers";
import { api, authedFetch } from "./utils/api";

// Routing and Shell Imports
import { RouterProvider, useRouter } from "./utils/Router";
import Sidebar from "./components/Sidebar";
import Onboarding from "./components/Onboarding";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Pages
import Home from "./pages/Home";
import Workspace from "./pages/Workspace";
import Goals from "./pages/Goals";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Knowledge from "./pages/Knowledge";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <RouterProvider>
      <AppContent />
    </RouterProvider>
  );
}

function AppContent() {
  const { currentPath, navigate } = useRouter();

  // Core Data States
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("zerohour_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("zerohour_habits");
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [schedule, setSchedule] = useState<ScheduleBlock[]>(() => {
    const saved = localStorage.getItem("zerohour_schedule");
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULE;
  });

  const [selectedTask, setSelectedTask] = useState<Task | null>(tasks[0] || null);
  const [planningDay, setPlanningDay] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [nudge, setNudge] = useState<{ text: string; actionText: string; taskId?: string } | null>(null);

  // Authentication & Onboarding States
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("zerohour_auth") === "true";
  });
  const [authPage, setAuthPage] = useState<"login" | "register">("login");
  const [username, setUsername] = useState(() => {
    return localStorage.getItem("zerohour_username") || "Operator";
  });
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem("zerohour_onboarded") !== "true" && isAuthenticated;
  });
  
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem("zerohour_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("zerohour_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("zerohour_schedule", JSON.stringify(schedule));
  }, [schedule]);

  // Load data from backend database when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    
    setIsLoadingData(true);
    api.me()
      .then(user => {
        setUsername(user.name);
        setShowOnboarding(!user.onboarded);
        localStorage.setItem("zerohour_onboarded", user.onboarded ? "true" : "false");
        
        return Promise.all([
          api.getTasks(),
          api.getHabits(),
          api.getSchedule()
        ]);
      })
      .then(([dbTasks, dbHabits, dbSchedule]) => {
        if (dbTasks.length > 0) {
          setTasks(dbTasks);
          setSelectedTask(dbTasks[0] || null);
        } else {
          INITIAL_TASKS.forEach(t => api.createTask(t).catch(e => console.error("Sync default task error:", e)));
          setTasks(INITIAL_TASKS);
          setSelectedTask(INITIAL_TASKS[0] || null);
        }

        if (dbHabits.length > 0) {
          setHabits(dbHabits);
        } else {
          INITIAL_HABITS.forEach(h => api.createHabit(h).catch(e => console.error("Sync default habit error:", e)));
          setHabits(INITIAL_HABITS);
        }

        if (dbSchedule.length > 0) {
          setSchedule(dbSchedule);
        } else {
          api.syncSchedule(INITIAL_SCHEDULE).catch(e => console.error("Sync default schedule error:", e));
          setSchedule(INITIAL_SCHEDULE);
        }
      })
      .catch(err => {
        console.error("Failed to fetch user data from server:", err);
      })
      .finally(() => {
        setIsLoadingData(false);
      });
  }, [isAuthenticated]);

  // Real-time clock & automatic risk evaluation loop
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      
      setTasks((prevTasks) => {
        let changed = false;
        const mapped = prevTasks.map((t) => {
          const expectedRisk = evaluateRisk(t);
          if (t.riskLevel !== expectedRisk) {
            changed = true;
            return { ...t, riskLevel: expectedRisk };
          }
          return t;
        });
        return changed ? mapped : prevTasks;
      });
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  // Proactive nudges
  useEffect(() => {
    const urgentPending = tasks.find(t => t.status !== "completed" && t.riskLevel === "at_risk");
    if (urgentPending) {
      setNudge({
        text: `You have ${urgentPending.subtasks.filter(s => !s.done).length} unfinished milestones for "${urgentPending.title}". Do you want me to block 45 minutes right now?`,
        actionText: "Accept Plan Shift",
        taskId: urgentPending.id
      });
    } else {
      setNudge({
        text: "System stabilized. Safe buffers scheduled. Ready to commit to LeetCode Daily Challenge?",
        actionText: "Check off Habit",
        taskId: "habit-leetcode"
      });
    }
  }, [tasks]);

  // Auth flow callbacks
  const handleLoginSuccess = (name: string) => {
    setIsAuthenticated(true);
    setUsername(name);
    localStorage.setItem("zerohour_auth", "true");
    localStorage.setItem("zerohour_username", name);
  };

  const handleOnboardingComplete = (profile: { name: string; focus: string; peakHours: string }) => {
    setShowOnboarding(false);
    localStorage.setItem("zerohour_onboarded", "true");
    localStorage.setItem("zerohour_profile", JSON.stringify(profile));

    api.saveOnboarding(profile.name, profile.focus, profile.peakHours)
      .then(() => navigate("/home"))
      .catch(e => console.error("Failed to save onboarding to DB:", e));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setShowOnboarding(false);
    api.logout();
    localStorage.removeItem("zerohour_auth");
    localStorage.removeItem("zerohour_username");
    localStorage.removeItem("zerohour_onboarded");
    navigate("/login");
  };

  // Route Guard redirects
  useEffect(() => {
    if (!isAuthenticated) {
      if (currentPath !== "/login" && currentPath !== "/register") {
        navigate("/login");
      }
    } else {
      if (currentPath === "/login" || currentPath === "/register" || currentPath === "/") {
        navigate("/home");
      }
    }
  }, [currentPath, isAuthenticated]);

  // Task captured from Smart Capture
  const handleTaskCaptured = (parsed: any) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: parsed.title,
      deadline: parsed.deadline || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: parsed.category || "General",
      urgencyScore: parsed.urgency_score || 5,
      importanceScore: parsed.importance_score || 5,
      estimatedEffortMinutes: parsed.estimated_effort_minutes || 60,
      status: "pending",
      subtasks: (parsed.subtasks || []).map((s: any, idx: number) => ({
        id: `subtask-${Date.now()}-${idx}`,
        parentId: `task-${Date.now()}`,
        title: s.title,
        done: false,
        microDeadline: s.micro_deadline || "Soon"
      })),
      riskLevel: "normal",
      createdAt: new Date().toISOString()
    };

    newTask.riskLevel = evaluateRisk(newTask);
    setTasks((prev) => [newTask, ...prev]);
    setSelectedTask(newTask);

    api.createTask(newTask).catch(e => console.error("Failed to sync new task:", e));
  };

  const handleAddTaskManually = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
    api.createTask(newTask).catch(e => console.error("Failed to sync manual task:", e));
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map((s) =>
            s.id === subtaskId ? { ...s, done: !s.done } : s
          );
          const updatedTask = { ...t, subtasks: updatedSubtasks };
          api.updateTask(updatedTask).catch(e => console.error("Failed to sync updated subtask:", e));
          return updatedTask;
        }
        return t;
      })
    );
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const newStatus = t.status === "completed" ? "pending" : "completed";
          const updatedTask = { ...t, status: newStatus as any };
          api.updateTask(updatedTask).catch(e => console.error("Failed to sync task status:", e));
          return updatedTask;
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
    api.deleteTask(taskId).catch(e => console.error("Failed to sync deleted task:", e));
  };

  const handlePlanDay = async () => {
    if (tasks.length === 0) return;
    setPlanningDay(true);
    try {
      const response = await authedFetch("/api/gemini/plan-day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => t.status !== "completed"),
          currentTime: new Date().toISOString(),
          freeSlots: "9:00 AM to 9:00 PM"
        })
      });

      if (!response.ok) throw new Error("Day planner endpoint error");

      const result = await response.json();
      if (result.blocks && result.blocks.length > 0) {
        const blocks: ScheduleBlock[] = result.blocks.map((b: any, idx: number) => ({
          id: `block-${Date.now()}-${idx}`,
          taskId: b.taskId,
          taskTitle: b.taskTitle,
          start: b.start,
          end: b.end,
          reason: b.reason
        }));
        setSchedule(blocks);
        api.syncSchedule(blocks).catch(e => console.error("Failed to sync schedule blocks:", e));
      }
    } catch (err) {
      console.error(err);
      // fallback focus blocks
      const fallbackSchedule = [
        {
          id: `f-${Date.now()}-1`,
          taskId: tasks[0]?.id || "task-ml-assign",
          taskTitle: tasks[0]?.title || "ML Project Consolidation",
          start: "11:00",
          end: "13:00",
          reason: "Optimized morning peak cognitive phase to complete classification graphs."
        },
        {
          id: `f-${Date.now()}-2`,
          taskId: tasks[1]?.id || "task-groceries",
          taskTitle: tasks[1]?.title || "Workshop Preps",
          start: "14:30",
          end: "16:00",
          reason: "Recess buffer scheduled post deep study block."
        }
      ];
      setSchedule(fallbackSchedule);
      api.syncSchedule(fallbackSchedule).catch(e => console.error("Failed to sync fallback schedule blocks:", e));
    } finally {
      setPlanningDay(false);
    }
  };

  const handleApplyEmergencyShift = (taskId: string, recoverySteps: string[]) => {
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return;

    const updatedSchedule: ScheduleBlock[] = [
      {
        id: `crisis-block-${Date.now()}`,
        taskId,
        taskTitle: `EMERGENCY FOCUS: ${targetTask.title}`,
        start: "12:15",
        end: "14:15",
        reason: `Auto-inserted block. Recovery actions: ${recoverySteps[0] || "Rapid core consolidation"}.`
      },
      ...schedule.filter(s => s.taskId !== taskId)
    ];

    setSchedule(updatedSchedule);
    setSelectedTask(targetTask);
    alert(`Shift Complete! Emergency focus block booked for ${targetTask.title} (12:15 - 14:15).`);

    api.syncSchedule(updatedSchedule).catch(e => console.error("Failed to sync emergency schedule:", e));
  };

  const handleVoiceAction = (actionType: string, payload: any) => {
    if (actionType === "add_task") {
      const added: Task = {
        id: `task-voice-${Date.now()}`,
        title: payload.title,
        deadline: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
        category: "General",
        urgencyScore: 8,
        importanceScore: 7,
        estimatedEffortMinutes: 90,
        status: "pending",
        subtasks: [
          { id: `sub-v-1`, parentId: `task-voice-${Date.now()}`, title: "Identify details", done: false, microDeadline: "In 2 hours" }
        ],
        createdAt: new Date().toISOString(),
        riskLevel: "normal"
      };
      setTasks((prev) => [added, ...prev]);
      setSelectedTask(added);
      api.createTask(added).catch(e => console.error("Failed to sync voice added task:", e));
    } else if (actionType === "push_deadline") {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === payload.taskId || t.title.toLowerCase().includes(payload.title?.toLowerCase())) {
            const currentDeadline = new Date(t.deadline);
            currentDeadline.setHours(currentDeadline.getHours() + (payload.pushHours || 2));
            const updated: Task = {
              ...t,
              deadline: currentDeadline.toISOString(),
              riskLevel: "normal"
            };
            api.updateTask(updated).catch(e => console.error("Failed to sync pushed deadline:", e));
            return updated;
          }
          return t;
        })
      );
    } else if (actionType === "complete_task") {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === payload.taskId || t.title.toLowerCase().includes(payload.title?.toLowerCase())) {
            const updated: Task = { ...t, status: "completed" };
            api.updateTask(updated).catch(e => console.error("Failed to sync voice completed task:", e));
            return updated;
          }
          return t;
        })
      );
    }
  };

  const handleExportICS = () => {
    const icsText = generateICS(schedule);
    const blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "zerohour-planner.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleToggleHabit = (habitId: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          const newHistory = { ...h.history };
          const checked = !newHistory[todayStr];
          newHistory[todayStr] = checked;
          
          let newStreak = h.streak;
          if (checked) {
            newStreak += 1;
          } else {
            newStreak = Math.max(0, newStreak - 1);
          }

          const updatedHabit = {
            ...h,
            streak: newStreak,
            history: newHistory
          };

          api.updateHabit(updatedHabit).catch(e => console.error("Failed to sync toggled habit:", e));

          return updatedHabit;
        }
        return h;
      })
    );
  };

  const handleSetDelegated = (taskId: string, subtaskId: string | null, delegatedTarget: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          let updatedTask: Task;
          if (subtaskId) {
            const updatedSubtasks = t.subtasks.map((s) =>
              s.id === subtaskId ? { ...s, delegatedTo: delegatedTarget, delegatable: true } : s
            );
            updatedTask = { ...t, subtasks: updatedSubtasks };
          } else {
            updatedTask = { ...t, delegatedTo: delegatedTarget, delegatable: true };
          }
          api.updateTask(updatedTask).catch(e => console.error("Failed to sync delegation target:", e));
          return updatedTask;
        }
        return t;
      })
    );
  };

  const handleToggleDelegatable = (taskId: string, subtaskId: string | null) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          let updatedTask: Task;
          if (subtaskId) {
            const updatedSubtasks = t.subtasks.map((s) =>
              s.id === subtaskId ? { ...s, delegatable: !s.delegatable } : s
            );
            updatedTask = { ...t, subtasks: updatedSubtasks };
          } else {
            updatedTask = { ...t, delegatable: !t.delegatable };
          }
          api.updateTask(updatedTask).catch(e => console.error("Failed to sync delegatable status:", e));
          return updatedTask;
        }
        return t;
      })
    );
  };

  const handleApplyNudgeAction = () => {
    if (!nudge) return;
    if (nudge.taskId === "habit-leetcode") {
      handleToggleHabit("habit-leetcode");
    } else if (nudge.taskId) {
      handleApplyEmergencyShift(nudge.taskId, ["Complete Abstract Section", "ZIP codebase"]);
    }
  };

  // 1. UN-AUTHENTICATED GATEWAY
  if (!isAuthenticated) {
    if (currentPath === "/register") {
      return (
        <Register 
          onRegisterSuccess={handleLoginSuccess} 
          onNavigateToLogin={() => navigate("/login")} 
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess} 
        onNavigateToRegister={() => navigate("/register")} 
      />
    );
  }

  // 2. ONBOARDING SEQUENCE WIZARD
  if (showOnboarding) {
    return (
      <Onboarding 
        initialName={username} 
        onComplete={handleOnboardingComplete} 
      />
    );
  }

  // 3. MAIN COGNITIVE OS WORKSPACE SHELL
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#04060a] text-slate-100 font-sans">
      
      {/* Sidebar Navigation */}
      <Sidebar username={username} onLogout={handleLogout} />

      {/* Main viewport area */}
      <main className="flex-grow flex flex-col p-6 min-w-0 overflow-hidden relative">
        
        {/* Dynamic Route Switching Container */}
        <div className="flex-grow min-h-0 relative">
          {currentPath === "/home" && (
            <Home 
              username={username}
              tasks={tasks}
              habits={habits}
              schedule={schedule}
              onPlanDay={handlePlanDay}
              planningDay={planningDay}
            />
          )}

          {currentPath === "/workspace" && (
            <Workspace 
              tasks={tasks}
              habits={habits}
              schedule={schedule}
              currentTime={currentTime}
              onVoiceAction={handleVoiceAction}
              onTaskCaptured={handleTaskCaptured}
              onToggleTaskStatus={handleToggleTaskStatus}
              onToggleHabit={handleToggleHabit}
            />
          )}

          {currentPath === "/goals" && (
            <Goals />
          )}

          {currentPath === "/tasks" && (
            <Tasks 
              tasks={tasks}
              selectedTask={selectedTask}
              setSelectedTask={setSelectedTask}
              onAddTaskManually={handleAddTaskManually}
              onDeleteTask={handleDeleteTask}
              onToggleTaskStatus={handleToggleTaskStatus}
              onToggleSubtask={handleToggleSubtask}
              onToggleDelegatable={handleToggleDelegatable}
              onApplyEmergencyShift={handleApplyEmergencyShift}
            />
          )}

          {currentPath === "/calendar" && (
            <Calendar 
              schedule={schedule}
              onPlanDay={handlePlanDay}
              planningDay={planningDay}
              onExportICS={handleExportICS}
            />
          )}

          {currentPath === "/knowledge" && (
            <Knowledge />
          )}

          {currentPath === "/analytics" && (
            <Analytics />
          )}

          {currentPath === "/settings" && (
            <Settings />
          )}
        </div>

        {/* Global Floating AI Nudge bar */}
        {nudge && currentPath !== "/workspace" && (
          <footer className="mt-4 p-3 bg-cyan-950/20 border border-cyan-900/25 rounded-2xl flex items-center justify-between gap-3 text-slate-350 text-xs shadow-lg shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="font-mono text-[11px] leading-relaxed">{nudge.text}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleApplyNudgeAction}
                className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black font-extrabold rounded-lg text-[10px] transition cursor-pointer"
              >
                {nudge.actionText}
              </button>
              <button 
                onClick={() => setNudge(null)}
                className="px-2.5 py-1.5 border border-slate-800 hover:border-slate-700 text-slate-450 rounded-lg text-[10px] transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
