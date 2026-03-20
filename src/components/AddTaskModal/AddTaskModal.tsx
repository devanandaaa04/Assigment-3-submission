import React, { useState, useEffect } from "react";
import { useStore } from "../../store/useStore";
import { CreateTaskPayload, Role, TaskStatus } from "../../types";
import { ROLE_LABELS } from "../../utils/filters";

export const AddTaskModal: React.FC = () => {
  const { addTaskModal, closeAddTaskModal, createTask, patients } = useStore();
  const [form, setForm] = useState<CreateTaskPayload>({
    title: "",
    assigneeRole: "nurse",
    dueDate: "",
    notes: "",
    category: "",
    status: "in_progress",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (addTaskModal.open) {
      setForm({ title: "", assigneeRole: "nurse", dueDate: "", notes: "", category: "", status: "in_progress" });
      setSubmitting(false);
    }
  }, [addTaskModal.open]);

  if (!addTaskModal.open || !addTaskModal.patientId) return null;

  const patient = patients.find((p) => p.id === addTaskModal.patientId);

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setSubmitting(true);
    await createTask(addTaskModal.patientId!, form);
    setSubmitting(false);
    closeAddTaskModal();
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%", padding: "9px 12px",
    borderRadius: 8, border: "1.5px solid #E2E8F0",
    fontSize: 13, outline: "none", color: "#1E293B",
    background: "#F8FAFC", boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 12, fontWeight: 600, color: "#64748B",
    marginBottom: 4, display: "block", letterSpacing: "0.03em",
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && closeAddTaskModal()}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(15, 23, 42, 0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        backdropFilter: "blur(4px)",
      }}
    >
      <div style={{
        background: "white", borderRadius: 16,
        padding: "28px 28px 24px",
        width: "min(480px, 92vw)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1E293B" }}>
              New Task
            </h2>
            {patient && (
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "#94A3B8" }}>
                Patient: {patient.name} · {patient.mrn}
              </p>
            )}
          </div>
          <button
            onClick={closeAddTaskModal}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: 20, color: "#94A3B8", padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>Task Title *</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Monthly creatinine labs"
              style={fieldStyle}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Assigned Role *</label>
              <select
                value={form.assigneeRole}
                onChange={(e) => setForm({ ...form, assigneeRole: e.target.value as Role })}
                style={fieldStyle}
              >
                {(["nurse", "dietician", "social_worker"] as Role[]).map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                style={fieldStyle}
              >
                <option value="in_progress">In Progress</option>
                <option value="overdue">Overdue</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                style={fieldStyle}
              >
                <option value="">— Select —</option>
                <option value="lab">🧪 Lab</option>
                <option value="diet">🥗 Diet</option>
                <option value="vaccination">💉 Vaccination</option>
                <option value="social">🤝 Social</option>
                <option value="access">🩺 Access Check</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Assignee Name (optional)</label>
            <input
              value={form.assigneeName ?? ""}
              onChange={(e) => setForm({ ...form, assigneeName: e.target.value || undefined })}
              placeholder="e.g. Kavitha S"
              style={fieldStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional notes..."
              rows={2}
              style={{ ...fieldStyle, resize: "vertical" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button
            onClick={closeAddTaskModal}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 8,
              border: "1.5px solid #E2E8F0", background: "white",
              cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#64748B",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!form.title.trim() || submitting}
            style={{
              flex: 2, padding: "10px 0", borderRadius: 8,
              border: "none",
              background: !form.title.trim() || submitting ? "#CBD5E1" : "linear-gradient(135deg, #3B82F6, #6366F1)",
              color: "white", cursor: !form.title.trim() || submitting ? "not-allowed" : "pointer",
              fontSize: 13, fontWeight: 700,
            }}
          >
            {submitting ? "Creating..." : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
};
