import { Task, Habit, ScheduleBlock } from "../types";

export const INITIAL_TASKS: Task[] = [
  {
    id: "task-ml-assign",
    title: "Submit ML Classification Assignment & Lab Report",
    deadline: new Date(Date.now() + 2 * 60 * 60 * 1000 + 45 * 60 * 1000).toISOString(), // 2 hrs 45 mins from now -> AT RISK!
    category: "Academics",
    urgencyScore: 9,
    importanceScore: 9,
    estimatedEffortMinutes: 150, // 2.5 hours effort for 2.75 hours remaining -> extremely tight / At Risk!
    status: "in_progress",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    riskLevel: "at_risk",
    subtasks: [
      { id: "sub-ml-1", parentId: "task-ml-assign", title: "Complete Hyperparameter Tuning Plot", done: true, microDeadline: "Finished" },
      { id: "sub-ml-2", parentId: "task-ml-assign", title: "Write Abstract & Discussion Section", done: false, microDeadline: "In 1 hour" },
      { id: "sub-ml-3", parentId: "task-ml-assign", title: "Format PDF and upload ZIP package", done: false, microDeadline: "In 2 hours" }
    ]
  },
  {
    id: "task-gdg-deck",
    title: "Create Slide Deck for GDG Workshop Prep",
    deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days from now
    category: "Work",
    urgencyScore: 6,
    importanceScore: 8,
    estimatedEffortMinutes: 180, // 3 hours
    status: "pending",
    createdAt: new Date().toISOString(),
    riskLevel: "normal",
    subtasks: [
      { id: "sub-gdg-1", parentId: "task-gdg-deck", title: "Draft learning goals & takeaways", done: false, microDeadline: "Day 2" },
      { id: "sub-gdg-2", parentId: "task-gdg-deck", title: "Build starter repository on GitHub", done: false, microDeadline: "Day 3" },
      { id: "sub-gdg-3", parentId: "task-gdg-deck", title: "Design live-coding exercises", done: false, microDeadline: "Day 3" }
    ]
  },
  {
    id: "task-groceries",
    title: "Weekly Grocery run & Meal Prep",
    deadline: new Date(Date.now() + 1.5 * 24 * 60 * 60 * 1000).toISOString(), // 36 hours from now
    category: "Personal",
    urgencyScore: 4,
    importanceScore: 5,
    estimatedEffortMinutes: 90, // 1.5 hours
    status: "pending",
    createdAt: new Date().toISOString(),
    riskLevel: "normal",
    subtasks: [
      { id: "sub-g-1", parentId: "task-groceries", title: "Write shopping checklist", done: true, microDeadline: "Done" },
      { id: "sub-g-2", parentId: "task-groceries", title: "Restock pantry staples", done: false, microDeadline: "Tomorrow" }
    ]
  }
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: "habit-leetcode",
    title: "LeetCode Daily Challenge",
    frequency: "daily",
    streak: 6,
    history: {
      "2026-06-19": true,
      "2026-06-20": true,
      "2026-06-21": true,
      "2026-06-22": true
    }
  },
  {
    id: "habit-gym",
    title: "Gym Strength Session",
    frequency: "3x_week",
    streak: 2,
    history: {
      "2026-06-21": true,
      "2026-06-18": true
    }
  }
];

export const INITIAL_SCHEDULE: ScheduleBlock[] = [
  {
    id: "block-1",
    taskId: "task-ml-assign",
    taskTitle: "Submit ML Classification Assignment & Lab Report",
    start: "10:00",
    end: "11:30",
    reason: "Identified as your cognitive peak hours. Scheduled before class to ensure complete focus."
  },
  {
    id: "block-2",
    taskId: "task-groceries",
    taskTitle: "Weekly Grocery run & Meal Prep",
    start: "17:00",
    end: "18:00",
    reason: "Low effort buffer block scheduled late afternoon during study recess."
  }
];

// Helper to calculate countdown time string
export function getCountdownString(isoString: string): { text: string; isUrgent: boolean; minutesLeft: number } {
  const diffMs = new Date(isoString).getTime() - Date.now();
  if (diffMs <= 0) {
    return { text: "Overdue", isUrgent: true, minutesLeft: 0 };
  }
  const diffMins = Math.floor(diffMs / (60 * 1000));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  
  if (hrs === 0) {
    return { text: `${mins}m left`, isUrgent: true, minutesLeft: diffMins };
  }
  if (hrs < 12) {
    return { text: `${hrs}h ${mins}m left`, isUrgent: hrs < 4, minutesLeft: diffMins };
  }
  const days = Math.floor(hrs / 24);
  if (days === 0) {
    return { text: `${hrs} hours left`, isUrgent: false, minutesLeft: diffMins };
  }
  return { text: `${days}d ${hrs % 24}h left`, isUrgent: false, minutesLeft: diffMins };
}

// EisenHower quad filter helper
export function getEisenhowerQuad(urgency: number, importance: number): "Do Now" | "Schedule" | "Delegate/Simplify" | "Drop/Postpone" {
  if (urgency >= 5 && importance >= 5) return "Do Now";
  if (urgency < 5 && importance >= 5) return "Schedule";
  if (urgency >= 5 && importance < 5) return "Delegate/Simplify";
  return "Drop/Postpone";
}

// Risk Evaluator: safety factor = 1.25. If hours_remaining < hours_required * 1.25, it's At Risk.
export function evaluateRisk(task: Task): "normal" | "at_risk" {
  if (task.status === "completed") return "normal";
  const diffMs = new Date(task.deadline).getTime() - Date.now();
  if (diffMs <= 0) return "at_risk";
  
  const minutesLeft = diffMs / (60 * 1000);
  const effortMinutesLeft = task.estimatedEffortMinutes;
  
  // Safety threshold of 1.25x
  const isAtRisk = minutesLeft < (effortMinutesLeft * 1.25);
  return isAtRisk ? "at_risk" : "normal";
}

// Generate .ics file text
export function generateICS(blocks: ScheduleBlock[]): string {
  let ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ZeroHour//Focus Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];

  blocks.forEach((block) => {
    const today = new Date();
    const [startH, startM] = block.start.split(":").map(Number);
    const [endH, endM] = block.end.split(":").map(Number);
    
    const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), startH, startM);
    const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), endH, endM);
    
    const formatICSDate = (d: Date) => {
      return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    ics.push(
      "BEGIN:VEVENT",
      `UID:block-${block.id}@zerohour.ai`,
      `DTSTAMP:${formatICSDate(new Date())}`,
      `DTSTART:${formatICSDate(startDate)}`,
      `DTEND:${formatICSDate(endDate)}`,
      `SUMMARY:ZeroHour Focus Block: ${block.taskTitle}`,
      `DESCRIPTION:AI Reason: ${block.reason}`,
      "END:VEVENT"
    );
  });

  ics.push("END:VCALENDAR");
  return ics.join("\r\n");
}
