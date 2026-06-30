export interface Subtask {
  id: string;
  parentId: string; // matches task.id
  title: string;
  done: boolean;
  microDeadline: string; // ISO datetime string or short phrase like "Friday 3pm"
  delegatedTo?: string;
  delegatable?: boolean;
}

export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO string
  category: string; // e.g. "Work", "Academics", "Personal", "Health"
  urgencyScore: number; // 1 to 10
  importanceScore: number; // 1 to 10
  estimatedEffortMinutes: number;
  status: "pending" | "in_progress" | "completed";
  subtasks: Subtask[];
  riskLevel: "normal" | "at_risk" | "safe";
  createdAt: string; // ISO string
  delegatedTo?: string;
  delegatable?: boolean;
}

export interface ScheduleBlock {
  id: string;
  taskId: string;
  taskTitle: string;
  start: string; // HH:MM or ISO string
  end: string; // HH:MM or ISO string
  reason: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: "daily" | "weekly" | "3x_week";
  streak: number;
  history: { [date: string]: boolean }; // e.g. { "2026-06-22": true }
}

export interface CrisisActionPlan {
  taskId: string;
  isTriggered: boolean;
  recoveryPlan: string[]; // checklist steps
  draftMessage: {
    channel: "email" | "slack" | "teams";
    subject?: string;
    recipient: string;
    message: string;
  };
  rePlannedBlock?: ScheduleBlock;
}

export interface VoiceCopilotDelta {
  spokenResponse: string;
  action?: {
    type: "add_task" | "push_deadline" | "complete_task" | "none";
    taskTitle?: string;
    deadlinePushHours?: number;
    taskId?: string;
  };
}

export interface DelegationDraft {
  taskId: string;
  subtaskId?: string;
  recipient: string;
  suggestedRecipients: string[];
  message: string;
  subject?: string;
  channel: "email" | "slack" | "teams";
}
