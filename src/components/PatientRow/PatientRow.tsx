import React, { useState } from "react";
import { PatientWithTasks, TaskStatus } from "../../types";
import { TaskCard } from "../TaskCard/TaskCard";
import { useStore } from "../../store/useStore";
import { STATUS_LABELS } from "../../utils/filters";

interface Props {
  data: PatientWithTasks;
}

const COLUMNS: TaskStatus[] = ["overdue", "in_progress", "completed"];

const COL_STYLES: Record<TaskStatus, { header: string; bg: string; border: string }> = {
  overdue: { header: "#DC2626", bg: "#FFF5F5", border: "#FCA5A5" },
  in_progress: { header: "#2563EB", bg: "#F0F9FF", border: "#BAE6FD" },
  completed: { header: "#16A34A", bg: "#F0FDF4", border: "#86EFAC" },
};

export const PatientRow: React.FC<Props> = ({ data }) => {
  const { patient, tasks, loading, error } = data;
  const { openAddTaskModal } = useStore();
  const [expanded, setExpanded] = useState(true);

  const tasksByStatus = COLUMNS.reduce((acc, status) => {
    acc[status] = tasks.filter((t) => t.status === status);
    return acc;
  }, {} as Record<TaskStatus, typeof tasks>);

  return (
    <div style={{
      background: "white",
      borderRadius: 14,
      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      overflow: "hidden",
      border: "1.5px solid #E2E8F0",
    }}>
      {/* Patient header */}
      <div
        onClick={() => setExpanded((e) => !e)}
        style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "14px 20px",
          background: "#F8FAFC",
          borderBottom: expanded ? "1.5px solid #E2E8F0" : "none",
          cursor: "pointer", userSelect: "none",
        }}
      >
        {/* Avatar */}
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #3B82F6, #6366F1)",
          color: "white", fontWeight: 700, fontSize: 14,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          {patient.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: "#1E293B" }}>
              {patient.name}
            </span>
            <span style={{
              fontSize: 11, color: "#94A3B8",
              background: "#F1F5F9", borderRadius: 4,
              padding: "2px 6px", fontFamily: "monospace",
            }}>
              {patient.mrn}
            </span>
            {patient.ward && (
              <span style={{ fontSize: 11, color: "#64748B" }}>
                🏥 {patient.ward}
              </span>
            )}
            {patient.age && (
              <span style={{ fontSize: 11, color: "#94A3B8" }}>
                {patient.age}y
              </span>
            )}
          </div>

          {/* Task count summary */}
          <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
            {COLUMNS.map((status) => (
              <span key={status} style={{
                fontSize: 11, color: COL_STYLES[status].header,
                fontWeight: 600,
              }}>
                {tasksByStatus[status].length} {STATUS_LABELS[status].toLowerCase()}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openAddTaskModal(patient.id);
            }}
            style={{
              fontSize: 12, padding: "5px 12px",
              borderRadius: 8, border: "1.5px solid #CBD5E1",
              background: "white", cursor: "pointer", fontWeight: 600,
              color: "#475569", display: "flex", alignItems: "center", gap: 5,
            }}
          >
            + Add Task
          </button>
          <span style={{
            fontSize: 16, color: "#94A3B8", transition: "transform 0.2s",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
            display: "inline-block",
          }}>▾</span>
        </div>
      </div>

      {/* Task columns */}
      {expanded && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 0,
        }}>
          {COLUMNS.map((status, idx) => (
            <div
              key={status}
              style={{
                padding: "12px 14px",
                background: COL_STYLES[status].bg,
                borderRight: idx < COLUMNS.length - 1 ? `1.5px solid ${COL_STYLES[status].border}` : "none",
                minHeight: 100,
              }}
            >
              {/* Column header */}
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                marginBottom: 10,
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: COL_STYLES[status].header,
                }} />
                <span style={{
                  fontSize: 12, fontWeight: 700, letterSpacing: "0.04em",
                  color: COL_STYLES[status].header, textTransform: "uppercase",
                }}>
                  {STATUS_LABELS[status]}
                </span>
                <span style={{
                  marginLeft: "auto", fontSize: 11,
                  background: COL_STYLES[status].header + "20",
                  color: COL_STYLES[status].header,
                  borderRadius: 10, padding: "1px 7px", fontWeight: 700,
                }}>
                  {tasksByStatus[status].length}
                </span>
              </div>

              {/* Loading */}
              {loading && (
                <div style={{
                  textAlign: "center", padding: 20,
                  color: "#94A3B8", fontSize: 12,
                }}>
                  Loading...
                </div>
              )}

              {/* Error */}
              {error && !loading && (
                <div style={{
                  padding: 10, borderRadius: 8,
                  background: "#FEF2F2", color: "#DC2626", fontSize: 12,
                  border: "1px solid #FCA5A5",
                }}>
                  ⚠️ {error}
                </div>
              )}

              {/* Tasks */}
              {!loading && !error && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {tasksByStatus[status].map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {tasksByStatus[status].length === 0 && (
                    <div style={{
                      textAlign: "center", padding: "16px 8px",
                      color: "#CBD5E1", fontSize: 12,
                    }}>
                      No tasks
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
