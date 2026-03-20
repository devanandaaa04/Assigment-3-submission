/**
 * State Management — Zustand
 *
 * Justification for choosing Zustand over alternatives:
 *  - React Query: great for server-state, but this app also needs local
 *    UI state (filters, modals, optimistic rollback queue) which would
 *    require a second store anyway.
 *  - Redux Toolkit: excellent for large teams but adds boilerplate
 *    (slices, selectors, thunks) disproportionate to this app's size.
 *  - Context/hooks: can't avoid prop-drilling for deeply nested updates
 *    (e.g. TaskCard → optimistic rollback); performance suffers at scale.
 *  - Zustand: flat atom-style mutations, no Provider wrapping, built-in
 *    devtools support, and small bundle footprint. The immer middleware
 *    makes optimistic mutations readable without manual spread chains.
 *
 * Optimistic UI strategy:
 *  1. On action (status change, new task): apply update immediately.
 *  2. Push previous state onto `optimisticQueue`.
 *  3. Fire API call in background.
 *  4a. Success → remove from queue, confirm state.
 *  4b. Failure → rollback from queue, show error toast.
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import {
  PatientSummary,
  Task,
  FilterState,
  OptimisticUpdate,
  PatientWithTasks,
  CreateTaskPayload,
  UpdateTaskPayload,
} from "../types";
import * as api from "../api/client";

interface AppState {
  // ── Data ──────────────────────────────────────────────────────────────────
  patients: PatientSummary[];
  patientTasksMap: Record<string, PatientWithTasks>;
  patientsLoading: boolean;
  patientsError: string | null;

  // ── Filters ───────────────────────────────────────────────────────────────
  filters: FilterState;

  // ── Optimistic queue ──────────────────────────────────────────────────────
  optimisticQueue: OptimisticUpdate[];

  // ── Toast ─────────────────────────────────────────────────────────────────
  toasts: { id: string; message: string; type: "error" | "success" }[];

  // ── Modal ─────────────────────────────────────────────────────────────────
  addTaskModal: { open: boolean; patientId: string | null };

  // ── Actions ───────────────────────────────────────────────────────────────
  fetchPatients: () => Promise<void>;
  fetchPatientTasks: (patientId: string) => Promise<void>;
  updateTaskStatus: (task: Task, newStatus: Task["status"]) => Promise<void>;
  createTask: (patientId: string, payload: CreateTaskPayload) => Promise<void>;
  setFilters: (partial: Partial<FilterState>) => void;
  dismissToast: (id: string) => void;
  openAddTaskModal: (patientId: string) => void;
  closeAddTaskModal: () => void;
}

export const useStore = create<AppState>()(
  devtools(
    immer((set, get) => ({
      patients: [],
      patientTasksMap: {},
      patientsLoading: false,
      patientsError: null,
      filters: { role: "all", time: "all", search: "" },
      optimisticQueue: [],
      toasts: [],
      addTaskModal: { open: false, patientId: null },

      // ── fetchPatients ──────────────────────────────────────────────────────
      fetchPatients: async () => {
        set((s) => { s.patientsLoading = true; s.patientsError = null; });
        const res = await api.getPatients();
        if (res.error || !res.data) {
          set((s) => { s.patientsLoading = false; s.patientsError = res.error; });
          return;
        }
        set((s) => {
          s.patients = res.data!;
          s.patientsLoading = false;
          // Initialise task map entries for each patient
          res.data!.forEach((p) => {
            if (!s.patientTasksMap[p.id]) {
              s.patientTasksMap[p.id] = {
                patient: p, tasks: [], loading: false, error: null,
              };
            }
          });
        });
        // Fetch tasks for all patients in parallel
        await Promise.all(res.data.map((p) => get().fetchPatientTasks(p.id)));
      },

      // ── fetchPatientTasks ──────────────────────────────────────────────────
      fetchPatientTasks: async (patientId) => {
        set((s) => {
          if (s.patientTasksMap[patientId]) {
            s.patientTasksMap[patientId].loading = true;
            s.patientTasksMap[patientId].error = null;
          }
        });
        const res = await api.getPatientTasks(patientId);
        set((s) => {
          if (!s.patientTasksMap[patientId]) return;
          s.patientTasksMap[patientId].loading = false;
          if (res.error || !res.data) {
            s.patientTasksMap[patientId].error = res.error;
          } else {
            s.patientTasksMap[patientId].tasks = res.data!;
          }
        });
      },

      // ── updateTaskStatus (optimistic) ──────────────────────────────────────
      updateTaskStatus: async (task, newStatus) => {
        const snapshot: OptimisticUpdate = {
          taskId: task.id,
          previousTask: { ...task },
          timestamp: Date.now(),
        };

        // 1. Apply optimistically
        set((s) => {
          s.optimisticQueue.push(snapshot);
          const entry = s.patientTasksMap[task.patientId];
          if (entry) {
            const idx = entry.tasks.findIndex((t) => t.id === task.id);
            if (idx !== -1) entry.tasks[idx].status = newStatus;
          }
        });

        // 2. Fire API
        const res = await api.updateTask(task.id, { status: newStatus });

        // 3a. Success — confirm
        if (res.data && !res.error) {
          set((s) => {
            s.optimisticQueue = s.optimisticQueue.filter((u) => u.taskId !== task.id);
            const entry = s.patientTasksMap[task.patientId];
            if (entry) {
              const idx = entry.tasks.findIndex((t) => t.id === task.id);
              if (idx !== -1) entry.tasks[idx] = res.data!;
            }
          });
          return;
        }

        // 3b. Failure — rollback
        set((s) => {
          const entry = s.patientTasksMap[task.patientId];
          if (entry) {
            const idx = entry.tasks.findIndex((t) => t.id === task.id);
            if (idx !== -1) entry.tasks[idx] = snapshot.previousTask;
          }
          s.optimisticQueue = s.optimisticQueue.filter((u) => u.taskId !== task.id);
          const toastId = `toast_${Date.now()}`;
          s.toasts.push({
            id: toastId, type: "error",
            message: `Failed to update "${task.title}": ${res.error}. Change rolled back.`,
          });
        });
      },

      // ── createTask ─────────────────────────────────────────────────────────
      createTask: async (patientId, payload) => {
        // Optimistic: add placeholder task immediately
        const tempId = `temp_${Date.now()}`;
        const now = new Date().toISOString();
        const tempTask: Task = {
          id: tempId, patientId,
          title: payload.title,
          status: payload.status ?? "in_progress",
          assigneeRole: payload.assigneeRole,
          assigneeName: payload.assigneeName,
          dueDate: payload.dueDate,
          notes: payload.notes,
          category: payload.category,
          createdAt: now, updatedAt: now,
        };

        set((s) => {
          if (s.patientTasksMap[patientId]) {
            s.patientTasksMap[patientId].tasks.push(tempTask);
          }
        });

        const res = await api.createTask(patientId, payload);

        set((s) => {
          const entry = s.patientTasksMap[patientId];
          if (!entry) return;
          if (res.data && !res.error) {
            // Replace temp with server-confirmed task
            entry.tasks = entry.tasks.map((t) => (t.id === tempId ? res.data! : t));
            s.toasts.push({
              id: `toast_${Date.now()}`, type: "success",
              message: `Task "${res.data!.title}" created successfully.`,
            });
          } else {
            // Rollback — remove optimistic task
            entry.tasks = entry.tasks.filter((t) => t.id !== tempId);
            s.toasts.push({
              id: `toast_${Date.now()}`, type: "error",
              message: `Failed to create task: ${res.error}`,
            });
          }
        });
      },

      // ── Filters ────────────────────────────────────────────────────────────
      setFilters: (partial) => {
        set((s) => { Object.assign(s.filters, partial); });
      },

      // ── Toasts ─────────────────────────────────────────────────────────────
      dismissToast: (id) => {
        set((s) => { s.toasts = s.toasts.filter((t) => t.id !== id); });
      },

      // ── Modal ──────────────────────────────────────────────────────────────
      openAddTaskModal: (patientId) => {
        set((s) => { s.addTaskModal = { open: true, patientId }; });
      },
      closeAddTaskModal: () => {
        set((s) => { s.addTaskModal = { open: false, patientId: null }; });
      },
    })),
    { name: "CarePlanStore" }
  )
);
