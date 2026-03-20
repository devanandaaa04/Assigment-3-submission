/**
 * Tests for Zustand store — state management
 *
 * Covers:
 *  1. fetchPatients — success and error paths
 *  2. updateTaskStatus with optimistic update + rollback
 *  3. createTask with optimistic add + rollback
 *  4. setFilters
 *  5. dismissToast
 */

import { act } from "@testing-library/react";
import { useStore } from "../store/useStore";
import * as api from "../api/client";

// Reset store and API state between tests
beforeEach(() => {
  api.__resetStore();
  useStore.setState({
    patients: [],
    patientTasksMap: {},
    patientsLoading: false,
    patientsError: null,
    filters: { role: "all", time: "all", search: "" },
    optimisticQueue: [],
    toasts: [],
    addTaskModal: { open: false, patientId: null },
  });
});

// ── Helper: inject a mock API call ─────────────────────────────────────────────
function mockApi<T extends keyof typeof api>(
  method: T,
  impl: (...args: any[]) => any
) {
  return jest.spyOn(api, method).mockImplementation(impl);
}

// ── 1. fetchPatients — success ─────────────────────────────────────────────────
describe("fetchPatients", () => {
  it("loads patients and their tasks on success", async () => {
    const mockPatients = [
      { id: "p1", name: "Test Patient", mrn: "MRN-TEST" },
    ];
    const mockTasks = [
      {
        id: "t1", patientId: "p1", title: "Lab check", status: "in_progress" as const,
        assigneeRole: "nurse" as const, createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    mockApi("getPatients", async () => ({ data: mockPatients, error: null, status: 200 }));
    mockApi("getPatientTasks", async () => ({ data: mockTasks, error: null, status: 200 }));

    await act(async () => {
      await useStore.getState().fetchPatients();
    });

    const state = useStore.getState();
    expect(state.patients).toHaveLength(1);
    expect(state.patients[0].name).toBe("Test Patient");
    expect(state.patientTasksMap["p1"].tasks).toHaveLength(1);
    expect(state.patientsLoading).toBe(false);
    expect(state.patientsError).toBeNull();
  });

  it("sets error when API fails", async () => {
    mockApi("getPatients", async () => ({
      data: null, error: "Network failure", status: 503,
    }));

    await act(async () => {
      await useStore.getState().fetchPatients();
    });

    const state = useStore.getState();
    expect(state.patientsError).toBe("Network failure");
    expect(state.patients).toHaveLength(0);
  });
});

// ── 2. updateTaskStatus — optimistic update + rollback ─────────────────────────
describe("updateTaskStatus", () => {
  const task = {
    id: "t1", patientId: "p1", title: "Lab check",
    status: "in_progress" as const,
    assigneeRole: "nurse" as const,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    useStore.setState({
      patientTasksMap: {
        p1: { patient: { id: "p1", name: "Test", mrn: "001" }, tasks: [task], loading: false, error: null },
      },
    });
  });

  it("applies optimistic update immediately before API resolves", async () => {
    let resolveApi!: (v: any) => void;
    const pending = new Promise((res) => { resolveApi = res; });
    mockApi("updateTask", () => pending);

    // Start update (don't await yet)
    const updatePromise = useStore.getState().updateTaskStatus(task, "completed");

    // Before API resolves, task should already be updated
    const optimisticState = useStore.getState();
    expect(optimisticState.patientTasksMap["p1"].tasks[0].status).toBe("completed");
    expect(optimisticState.optimisticQueue).toHaveLength(1);

    // Resolve API
    resolveApi({ data: { ...task, status: "completed" }, error: null, status: 200 });
    await act(async () => { await updatePromise; });

    // Queue should be cleared after success
    expect(useStore.getState().optimisticQueue).toHaveLength(0);
  });

  it("rolls back optimistic update on API failure", async () => {
    mockApi("updateTask", async () => ({
      data: null, error: "Network error", status: 503,
    }));

    await act(async () => {
      await useStore.getState().updateTaskStatus(task, "completed");
    });

    const state = useStore.getState();
    // Status should be rolled back to original
    expect(state.patientTasksMap["p1"].tasks[0].status).toBe("in_progress");
    // Error toast should be shown
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].type).toBe("error");
    expect(state.toasts[0].message).toContain("rolled back");
    // Queue cleared
    expect(state.optimisticQueue).toHaveLength(0);
  });
});

// ── 3. createTask — optimistic add + rollback ──────────────────────────────────
describe("createTask", () => {
  beforeEach(() => {
    useStore.setState({
      patientTasksMap: {
        p1: { patient: { id: "p1", name: "Test", mrn: "001" }, tasks: [], loading: false, error: null },
      },
    });
  });

  it("adds task optimistically and confirms on success", async () => {
    const serverTask = {
      id: "server_t1", patientId: "p1", title: "New lab",
      status: "in_progress" as const, assigneeRole: "nurse" as const,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };

    let resolveApi!: (v: any) => void;
    const pending = new Promise((res) => { resolveApi = res; });
    mockApi("createTask", () => pending);

    const createPromise = useStore.getState().createTask("p1", {
      title: "New lab", assigneeRole: "nurse",
    });

    // Optimistic task should exist immediately
    expect(useStore.getState().patientTasksMap["p1"].tasks).toHaveLength(1);
    expect(useStore.getState().patientTasksMap["p1"].tasks[0].id).toMatch(/^temp_/);

    resolveApi({ data: serverTask, error: null, status: 201 });
    await act(async () => { await createPromise; });

    const tasks = useStore.getState().patientTasksMap["p1"].tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe("server_t1"); // replaced with server id
  });

  it("removes optimistic task on failure", async () => {
    mockApi("createTask", async () => ({
      data: null, error: "Server error", status: 500,
    }));

    await act(async () => {
      await useStore.getState().createTask("p1", { title: "New lab", assigneeRole: "nurse" });
    });

    expect(useStore.getState().patientTasksMap["p1"].tasks).toHaveLength(0);
    expect(useStore.getState().toasts[0].type).toBe("error");
  });
});

// ── 4. setFilters ──────────────────────────────────────────────────────────────
describe("setFilters", () => {
  it("updates only the specified filter fields", () => {
    useStore.getState().setFilters({ role: "nurse" });
    expect(useStore.getState().filters.role).toBe("nurse");
    expect(useStore.getState().filters.time).toBe("all"); // unchanged

    useStore.getState().setFilters({ time: "overdue", search: "lab" });
    expect(useStore.getState().filters.time).toBe("overdue");
    expect(useStore.getState().filters.search).toBe("lab");
    expect(useStore.getState().filters.role).toBe("nurse"); // still set
  });
});

// ── 5. dismissToast ────────────────────────────────────────────────────────────
describe("dismissToast", () => {
  it("removes toast by id", () => {
    useStore.setState({
      toasts: [
        { id: "t1", message: "Error 1", type: "error" },
        { id: "t2", message: "Error 2", type: "error" },
      ],
    });
    useStore.getState().dismissToast("t1");
    const { toasts } = useStore.getState();
    expect(toasts).toHaveLength(1);
    expect(toasts[0].id).toBe("t2");
  });
});
