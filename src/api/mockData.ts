import { PatientSummary, Task } from "../types";

export const MOCK_PATIENTS: PatientSummary[] = [
  { id: "p1", name: "Arjun Mehta", mrn: "MRN-001", ward: "Dialysis A", age: 58 },
  { id: "p2", name: "Priya Nair", mrn: "MRN-002", ward: "Dialysis B", age: 45 },
  { id: "p3", name: "Ramesh Kumar", mrn: "MRN-003", ward: "Dialysis A", age: 67 },
  { id: "p4", name: "Sunita Reddy", mrn: "MRN-004", ward: "Dialysis C", age: 52 },
];

const today = new Date();
const fmt = (d: Date) => d.toISOString().split("T")[0];
const daysFromNow = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return fmt(d);
};

export const MOCK_TASKS: Task[] = [
  // Arjun
  {
    id: "t1", patientId: "p1", title: "Monthly creatinine & BUN labs", status: "overdue",
    assigneeRole: "nurse", assigneeName: "Kavitha S", dueDate: daysFromNow(-3),
    category: "lab", createdAt: daysFromNow(-10), updatedAt: daysFromNow(-3),
  },
  {
    id: "t2", patientId: "p1", title: "Diet counselling — phosphorus restriction", status: "in_progress",
    assigneeRole: "dietician", assigneeName: "Meena R", dueDate: daysFromNow(0),
    notes: "Patient struggles with dairy avoidance.", category: "diet",
    createdAt: daysFromNow(-5), updatedAt: daysFromNow(-1),
  },
  {
    id: "t3", patientId: "p1", title: "Flu vaccination", status: "completed",
    assigneeRole: "nurse", assigneeName: "Kavitha S", dueDate: daysFromNow(-7),
    category: "vaccination", createdAt: daysFromNow(-15), updatedAt: daysFromNow(-7),
  },
  {
    id: "t4", patientId: "p1", title: "Social support assessment", status: "in_progress",
    assigneeRole: "social_worker", assigneeName: "Dinesh P", dueDate: daysFromNow(2),
    category: "social", createdAt: daysFromNow(-2), updatedAt: daysFromNow(-1),
  },

  // Priya
  {
    id: "t5", patientId: "p2", title: "Access site inspection", status: "overdue",
    assigneeRole: "nurse", assigneeName: "Kavitha S", dueDate: daysFromNow(-1),
    category: "access", createdAt: daysFromNow(-8), updatedAt: daysFromNow(-1),
  },
  {
    id: "t6", patientId: "p2", title: "Potassium diet review", status: "upcoming" as any,
    assigneeRole: "dietician", assigneeName: "Meena R", dueDate: daysFromNow(5),
    category: "diet", createdAt: daysFromNow(-1), updatedAt: daysFromNow(-1),
  },
  {
    id: "t7", patientId: "p2", title: "Insurance follow-up", status: "in_progress",
    assigneeRole: "social_worker", dueDate: daysFromNow(1),
    category: "social", createdAt: daysFromNow(-3), updatedAt: daysFromNow(0),
  },

  // Ramesh
  {
    id: "t8", patientId: "p3", title: "Hemoglobin check", status: "overdue",
    assigneeRole: "nurse", assigneeName: "Rajan K", dueDate: daysFromNow(-5),
    category: "lab", createdAt: daysFromNow(-12), updatedAt: daysFromNow(-5),
  },
  {
    id: "t9", patientId: "p3", title: "Protein intake counselling", status: "completed",
    assigneeRole: "dietician", assigneeName: "Meena R", dueDate: daysFromNow(-2),
    category: "diet", createdAt: daysFromNow(-9), updatedAt: daysFromNow(-2),
  },
  {
    id: "t10", patientId: "p3", title: "Family meeting — care goals", status: "in_progress",
    assigneeRole: "social_worker", assigneeName: "Dinesh P", dueDate: daysFromNow(3),
    category: "social", createdAt: daysFromNow(-4), updatedAt: daysFromNow(0),
  },

  // Sunita
  {
    id: "t11", patientId: "p4", title: "Hepatitis B vaccine booster", status: "in_progress",
    assigneeRole: "nurse", dueDate: daysFromNow(0),
    category: "vaccination", createdAt: daysFromNow(-6), updatedAt: daysFromNow(-1),
  },
  {
    id: "t12", patientId: "p4", title: "Fluid intake monitoring plan", status: "completed",
    assigneeRole: "dietician", assigneeName: "Aruna T", dueDate: daysFromNow(-4),
    category: "diet", createdAt: daysFromNow(-14), updatedAt: daysFromNow(-4),
  },
];
