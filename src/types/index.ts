// ============================================================
// DATA CONTRACTS — Justification:
//   - TaskStatus is a discriminated union so new statuses
//     force exhaustive checks at compile time.
//   - Role is a string-literal union; adding a new role
//     (e.g. "pharmacist") only requires one union entry and
//     the filter config — the UI auto-adapts.
//   - Task uses optional fields (notes, dueDate) because the
//     backend shape is explicitly "intentionally unspecified".
//     zod/runtime validation strips unknown keys gracefully.
//   - PatientSummary is kept lean (list endpoint payload);
//     tasks are fetched separately to avoid over-fetching.
// ============================================================

export type TaskStatus = "overdue" | "in_progress" | "completed";

export type Role = "nurse" | "dietician" | "social_worker";

export type TimeFilter = "overdue" | "due_today" | "upcoming" | "all";

// DTO returned by GET /patients
export interface PatientSummary {
  id: string;
  name: string;
  mrn: string; // medical record number
  ward?: string;
  age?: number;
}

// DTO returned by GET /patients/:id/tasks
export interface Task {
  id: string;
  patientId: string;
  title: string;
  status: TaskStatus;
  assigneeRole: Role;
  assigneeName?: string;
  dueDate?: string; // ISO 8601 date string
  notes?: string;
  category?: string; // e.g. "lab", "diet", "vaccination"
  createdAt: string;
  updatedAt: string;
}

// POST /patients/:id/tasks — request body
export interface CreateTaskPayload {
  title: string;
  assigneeRole: Role;
  assigneeName?: string;
  dueDate?: string;
  notes?: string;
  category?: string;
  status?: TaskStatus;
}

// PATCH /tasks/:id — request body (all fields optional)
export interface UpdateTaskPayload {
  status?: TaskStatus;
  assigneeRole?: Role;
  assigneeName?: string;
  dueDate?: string;
  notes?: string;
}

// UI-level state shape combining patient + their tasks
export interface PatientWithTasks {
  patient: PatientSummary;
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

// Filter state
export interface FilterState {
  role: Role | "all";
  time: TimeFilter;
  search: string;
}

// Optimistic update tracking
export interface OptimisticUpdate {
  taskId: string;
  previousTask: Task;
  timestamp: number;
}

// API response wrapper — tolerates missing optional fields
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}
