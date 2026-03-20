/**
 * Mock API Client — simulates the backend described in the assignment.
 *
 * Rationale for architecture:
 *  - All state lives in module-level mutable store (simulates a DB).
 *  - Each call has a configurable failure rate to test error handling.
 *  - Responses are deliberately stripped of unknown fields to simulate
 *    "unexpected shapes" the assignment requires us to handle gracefully.
 *  - All calls return ApiResponse<T> so callers never throw; they branch
 *    on .error instead, enabling optimistic rollbacks.
 */

import { MOCK_PATIENTS, MOCK_TASKS } from "./mockData";
import {
  PatientSummary,
  Task,
  CreateTaskPayload,
  UpdateTaskPayload,
  ApiResponse,
} from "../types";

// ── In-memory store ──────────────────────────────────────────────────────────
let patientStore: PatientSummary[] = [...MOCK_PATIENTS];
let taskStore: Task[] = [...MOCK_TASKS];

// ── Config ───────────────────────────────────────────────────────────────────
const BASE_DELAY_MS = 400;
const FAILURE_RATE = 0.12; // 12% chance of random failure per call

function delay(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

function maybeNetworkError(): boolean {
  return Math.random() < FAILURE_RATE;
}

function stripUnknownFields<T extends object>(obj: T, knownKeys: (keyof T)[]): Partial<T> {
  // Simulates backend returning unexpected/partial shapes
  return knownKeys.reduce((acc, key) => {
    if (obj[key] !== undefined) acc[key] = obj[key];
    return acc;
  }, {} as Partial<T>);
}

// ── GET /patients ────────────────────────────────────────────────────────────
export async function getPatients(): Promise<ApiResponse<PatientSummary[]>> {
  await delay(BASE_DELAY_MS);
  if (maybeNetworkError()) {
    return { data: null, error: "Network error: failed to fetch patients", status: 503 };
  }
  // Occasionally return partial fields (missing optional ward/age)
  const data = patientStore.map((p) =>
    Math.random() > 0.3
      ? p
      : (stripUnknownFields(p, ["id", "name", "mrn"]) as PatientSummary)
  );
  return { data, error: null, status: 200 };
}

// ── GET /patients/:id/tasks ──────────────────────────────────────────────────
export async function getPatientTasks(patientId: string): Promise<ApiResponse<Task[]>> {
  await delay(BASE_DELAY_MS + Math.random() * 200);
  if (maybeNetworkError()) {
    return { data: null, error: `Network error: failed to fetch tasks for patient ${patientId}`, status: 503 };
  }
  const tasks = taskStore.filter((t) => t.patientId === patientId);
  return { data: tasks, error: null, status: 200 };
}

// ── POST /patients/:id/tasks ─────────────────────────────────────────────────
export async function createTask(
  patientId: string,
  payload: CreateTaskPayload
): Promise<ApiResponse<Task>> {
  await delay(BASE_DELAY_MS + 200);
  if (maybeNetworkError()) {
    return { data: null, error: "Network error: failed to create task", status: 503 };
  }
  const now = new Date().toISOString();
  const newTask: Task = {
    id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    patientId,
    title: payload.title,
    status: payload.status ?? "in_progress",
    assigneeRole: payload.assigneeRole,
    assigneeName: payload.assigneeName,
    dueDate: payload.dueDate,
    notes: payload.notes,
    category: payload.category,
    createdAt: now,
    updatedAt: now,
  };
  taskStore = [...taskStore, newTask];
  return { data: newTask, error: null, status: 201 };
}

// ── PATCH /tasks/:id ─────────────────────────────────────────────────────────
export async function updateTask(
  taskId: string,
  payload: UpdateTaskPayload
): Promise<ApiResponse<Task>> {
  await delay(BASE_DELAY_MS + 100);
  if (maybeNetworkError()) {
    return { data: null, error: "Network error: failed to update task", status: 503 };
  }
  const idx = taskStore.findIndex((t) => t.id === taskId);
  if (idx === -1) {
    return { data: null, error: `Task ${taskId} not found`, status: 404 };
  }
  const updated: Task = {
    ...taskStore[idx],
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  taskStore = taskStore.map((t) => (t.id === taskId ? updated : t));
  return { data: updated, error: null, status: 200 };
}

// ── Utility: reset store (used in tests) ────────────────────────────────────
export function __resetStore() {
  patientStore = [...MOCK_PATIENTS];
  taskStore = [...MOCK_TASKS];
}

export function __forceNextFailure() {
  // For testing: monkey-patch failure rate temporarily — handled in tests
}
