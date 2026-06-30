import { Task, Habit, ScheduleBlock } from "../types";

export async function authedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("zerohour_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    localStorage.removeItem("zerohour_token");
  }

  return res;
}

// Health check to ensure backend is reachable
async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch("/api/health", { 
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });
    return res.ok;
  } catch (err) {
    console.error("Backend health check failed:", err);
    return false;
  }
}

// Wrapper to ensure backend is available before auth operations
async function withBackendCheck<T>(fn: () => Promise<T>): Promise<T> {
  const isHealthy = await checkBackendHealth();
  if (!isHealthy) {
    throw new Error("Backend server is not responding. Please ensure the backend is running on port 3000.");
  }
  return fn();
}

export const api = {
  // Authentication
  async login(email: string, password: string) {
    return withBackendCheck(async () => {
      let res: Response;
      try {
        res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
      } catch (err: any) {
        throw new Error("Cannot connect to backend. Please ensure the server is running on port 3000.");
      }

      if (!res.ok) {
        let errorMsg = "Login failed";
        try {
          const data = await res.json();
          errorMsg = data.error || errorMsg;
        } catch {
          errorMsg = `Login failed (${res.status}): ${res.statusText}`;
        }
        throw new Error(errorMsg);
      }

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid response from backend. Please ensure the backend is properly configured.");
      }

      if (!data.token || !data.user) {
        throw new Error("Backend did not return a valid token. Authentication failed.");
      }

      localStorage.setItem("zerohour_token", data.token);
      return data.user;
    });
  },

  async register(name: string, email: string, password: string) {
    return withBackendCheck(async () => {
      let res: Response;
      try {
        res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
      } catch (err: any) {
        throw new Error("Cannot connect to backend. Please ensure the server is running on port 3000.");
      }

      if (!res.ok) {
        let errorMsg = "Registration failed";
        try {
          const data = await res.json();
          errorMsg = data.error || errorMsg;
        } catch {
          errorMsg = `Registration failed (${res.status}): ${res.statusText}`;
        }
        throw new Error(errorMsg);
      }

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid response from backend. Please ensure the backend is properly configured.");
      }

      if (!data.token || !data.user) {
        throw new Error("Backend did not return a valid token. Registration failed.");
      }

      localStorage.setItem("zerohour_token", data.token);
      return data.user;
    });
  },

  async me() {
    const res = await authedFetch("/api/auth/me");
    if (!res.ok) {
      throw new Error("Failed to fetch user context");
    }
    return res.json();
  },

  async saveOnboarding(name: string, focus: string, peakHours: string) {
    const res = await authedFetch("/api/auth/onboarding", {
      method: "POST",
      body: JSON.stringify({ name, focus, peakHours }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Onboarding save failed");
    }
    return res.json();
  },

  async saveSettings(aiTone: string) {
    const res = await authedFetch("/api/auth/settings", {
      method: "POST",
      body: JSON.stringify({ aiTone }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Settings sync failed");
    }
    return res.json();
  },

  logout() {
    localStorage.removeItem("zerohour_token");
  },

  // Tasks
  async getTasks(): Promise<Task[]> {
    const res = await authedFetch("/api/tasks");
    if (!res.ok) throw new Error("Failed to fetch tasks");
    return res.json();
  },

  async createTask(task: Task) {
    const res = await authedFetch("/api/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error("Failed to create task");
    return res.json();
  },

  async updateTask(task: Task) {
    const res = await authedFetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify(task),
    });
    if (!res.ok) throw new Error("Failed to update task");
    return res.json();
  },

  async deleteTask(id: string) {
    const res = await authedFetch(`/api/tasks/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete task");
    return res.json();
  },

  // Habits
  async getHabits(): Promise<Habit[]> {
    const res = await authedFetch("/api/habits");
    if (!res.ok) throw new Error("Failed to fetch habits");
    return res.json();
  },

  async createHabit(habit: Habit) {
    const res = await authedFetch("/api/habits", {
      method: "POST",
      body: JSON.stringify(habit),
    });
    if (!res.ok) throw new Error("Failed to create habit");
    return res.json();
  },

  async updateHabit(habit: Habit) {
    const res = await authedFetch(`/api/habits/${habit.id}`, {
      method: "PUT",
      body: JSON.stringify(habit),
    });
    if (!res.ok) throw new Error("Failed to update habit");
    return res.json();
  },

  async deleteHabit(id: string) {
    const res = await authedFetch(`/api/habits/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete habit");
    return res.json();
  },

  // Schedule Blocks
  async getSchedule(): Promise<ScheduleBlock[]> {
    const res = await authedFetch("/api/schedule");
    if (!res.ok) throw new Error("Failed to fetch schedule");
    return res.json();
  },

  async syncSchedule(blocks: ScheduleBlock[]) {
    const res = await authedFetch("/api/schedule", {
      method: "POST",
      body: JSON.stringify({ blocks }),
    });
    if (!res.ok) throw new Error("Failed to sync schedule");
    return res.json();
  },
};
