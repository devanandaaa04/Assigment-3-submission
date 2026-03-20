/**
 * Tests for filter utilities and useFilteredPatients hook
 *
 * Covers:
 *  1. applyFilters — role filter
 *  2. applyFilters — time filter (overdue, due today, upcoming)
 *  3. applyFilters — search filter
 *  4. applyFilters — combined filters
 *  5. getTaskTimeCategory correctness
 *  6. formatDueDate display strings
 */

import { applyFilters, getTaskTimeCategory, formatDueDate } from "../utils/filters";
import { Task, FilterState } from "../types";

const makeTask = (overrides: Partial<Task>): Task => ({
  id: "t1",
  patientId: "p1",
  title: "Default task",
  status: "in_progress",
  assigneeRole: "nurse",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

const defaultFilters: FilterState = { role: "all", time: "all", search: "" };

const todayStr = () => new Date().toISOString().split("T")[0];
const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
};

// ── 1. Role filter ────────────────────────────────────────────────────────────
describe("applyFilters — role", () => {
  const tasks = [
    makeTask({ id: "t1", assigneeRole: "nurse" }),
    makeTask({ id: "t2", assigneeRole: "dietician" }),
    makeTask({ id: "t3", assigneeRole: "social_worker" }),
  ];

  it("returns all tasks when role is 'all'", () => {
    expect(applyFilters(tasks, defaultFilters)).toHaveLength(3);
  });

  it("filters to only nurse tasks", () => {
    const result = applyFilters(tasks, { ...defaultFilters, role: "nurse" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("filters to only dietician tasks", () => {
    const result = applyFilters(tasks, { ...defaultFilters, role: "dietician" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });
});

// ── 2. Time filter ─────────────────────────────────────────────────────────────
describe("applyFilters — time", () => {
  const tasks = [
    makeTask({ id: "overdue", dueDate: daysFromNow(-3) }),
    makeTask({ id: "today", dueDate: todayStr() }),
    makeTask({ id: "upcoming", dueDate: daysFromNow(5) }),
  ];

  it("shows only overdue tasks", () => {
    const result = applyFilters(tasks, { ...defaultFilters, time: "overdue" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("overdue");
  });

  it("shows only due today tasks", () => {
    const result = applyFilters(tasks, { ...defaultFilters, time: "due_today" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("today");
  });

  it("shows only upcoming tasks", () => {
    const result = applyFilters(tasks, { ...defaultFilters, time: "upcoming" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("upcoming");
  });
});

// ── 3. Search filter ──────────────────────────────────────────────────────────
describe("applyFilters — search", () => {
  const tasks = [
    makeTask({ id: "t1", title: "Monthly creatinine labs" }),
    makeTask({ id: "t2", title: "Diet counselling", notes: "potassium restriction" }),
    makeTask({ id: "t3", title: "Vaccination", assigneeName: "Dr Kavitha" }),
  ];

  it("matches on title (case-insensitive)", () => {
    const result = applyFilters(tasks, { ...defaultFilters, search: "creatinine" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("matches on notes", () => {
    const result = applyFilters(tasks, { ...defaultFilters, search: "potassium" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("matches on assignee name", () => {
    const result = applyFilters(tasks, { ...defaultFilters, search: "kavitha" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t3");
  });

  it("returns empty when no match", () => {
    const result = applyFilters(tasks, { ...defaultFilters, search: "xyz_no_match" });
    expect(result).toHaveLength(0);
  });
});

// ── 4. Combined filters ────────────────────────────────────────────────────────
describe("applyFilters — combined", () => {
  const tasks = [
    makeTask({ id: "t1", assigneeRole: "nurse", dueDate: daysFromNow(-1), title: "Overdue nurse lab" }),
    makeTask({ id: "t2", assigneeRole: "nurse", dueDate: daysFromNow(3), title: "Upcoming nurse" }),
    makeTask({ id: "t3", assigneeRole: "dietician", dueDate: daysFromNow(-1), title: "Overdue diet" }),
  ];

  it("applies role + time filter together", () => {
    const result = applyFilters(tasks, { role: "nurse", time: "overdue", search: "" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("applies all three filters together", () => {
    const result = applyFilters(tasks, { role: "nurse", time: "overdue", search: "lab" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });
});

// ── 5. getTaskTimeCategory ─────────────────────────────────────────────────────
describe("getTaskTimeCategory", () => {
  it("classifies past date as overdue", () => {
    expect(getTaskTimeCategory(makeTask({ dueDate: daysFromNow(-5) }))).toBe("overdue");
  });

  it("classifies today as due_today", () => {
    expect(getTaskTimeCategory(makeTask({ dueDate: todayStr() }))).toBe("due_today");
  });

  it("classifies future date as upcoming", () => {
    expect(getTaskTimeCategory(makeTask({ dueDate: daysFromNow(3) }))).toBe("upcoming");
  });

  it("classifies missing dueDate as upcoming", () => {
    expect(getTaskTimeCategory(makeTask({ dueDate: undefined }))).toBe("upcoming");
  });
});

// ── 6. formatDueDate ──────────────────────────────────────────────────────────
describe("formatDueDate", () => {
  it("shows 'Today' for today", () => {
    expect(formatDueDate(todayStr())).toBe("Today");
  });

  it("shows 'Tomorrow' for tomorrow", () => {
    expect(formatDueDate(daysFromNow(1))).toBe("Tomorrow");
  });

  it("shows 'Yesterday' for yesterday", () => {
    expect(formatDueDate(daysFromNow(-1))).toBe("Yesterday");
  });

  it("shows 'Xd overdue' for older dates", () => {
    const result = formatDueDate(daysFromNow(-5));
    expect(result).toMatch(/5d overdue/);
  });

  it("handles undefined", () => {
    expect(formatDueDate(undefined)).toBe("No due date");
  });
});
