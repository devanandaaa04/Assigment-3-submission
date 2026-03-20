import { Task, FilterState, TimeFilter } from "../types";

// ── Date helpers ─────────────────────────────────────────────────────────────
export function getTaskTimeCategory(task: Task): TimeFilter {
  if (!task.dueDate) return "upcoming";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = due.getTime() - today.getTime();
  if (diff < 0) return "overdue";
  if (diff === 0) return "due_today";
  return "upcoming";
}

export function formatDueDate(dueDate?: string): string {
  if (!dueDate) return "No due date";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < -1) return `${Math.abs(Math.round(diff))}d overdue`;
  if (diff === -1) return "Yesterday";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return due.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

// ── Filter logic ─────────────────────────────────────────────────────────────
export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
  return tasks.filter((task) => {
    // Role filter
    if (filters.role !== "all" && task.assigneeRole !== filters.role) return false;

    // Time filter
    if (filters.time !== "all") {
      const category = getTaskTimeCategory(task);
      if (filters.time === "overdue" && category !== "overdue") return false;
      if (filters.time === "due_today" && category !== "due_today") return false;
      if (filters.time === "upcoming" && category !== "upcoming") return false;
    }

    // Search filter
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const haystack = [task.title, task.assigneeName, task.category, task.notes]
        .filter(Boolean).join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

// ── Role display helpers ──────────────────────────────────────────────────────
export const ROLE_LABELS: Record<string, string> = {
  nurse: "Nurse",
  dietician: "Dietician",
  social_worker: "Social Worker",
  all: "All Roles",
};

export const ROLE_COLORS: Record<string, string> = {
  nurse: "#3B82F6",       // blue
  dietician: "#10B981",   // emerald
  social_worker: "#8B5CF6", // violet
};

export const STATUS_LABELS: Record<string, string> = {
  overdue: "Overdue",
  in_progress: "In Progress",
  completed: "Completed",
};

export const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  overdue:     { bg: "#FEF2F2", text: "#DC2626", dot: "#EF4444" },
  in_progress: { bg: "#EFF6FF", text: "#2563EB", dot: "#3B82F6" },
  completed:   { bg: "#F0FDF4", text: "#16A34A", dot: "#22C55E" },
};

export const CATEGORY_ICONS: Record<string, string> = {
  lab: "🧪",
  diet: "🥗",
  vaccination: "💉",
  social: "🤝",
  access: "🩺",
};
