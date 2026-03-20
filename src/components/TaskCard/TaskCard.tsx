import React, { useState } from "react";
import { Task, TaskStatus } from "../../types";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import { useStore } from "../../store/useStore";
import { formatDueDate, ROLE_LABELS, ROLE_COLORS, CATEGORY_ICONS } from "../../utils/filters";

interface Props {
  task: Task;
  isOptimistic?: boolean;
}

const STATUS_CYCLE: TaskStatus[] = ["in_progress", "completed", "overdue"];

export const TaskCard: React.FC<Props> = ({ task, isOptimistic = false }) => {
  const { updateTaskStatus } = useStore();
  const [hovered, setHovered] = useState(false);

  const roleColor = ROLE_COLORS[task.assigneeRole] ?? "#94A3B8";
  const icon = CATEGORY_ICONS[task.category ?? ""] ?? "📋";
  const dueLabel = formatDueDate(task.dueDate);
  const isOverdue = task.status === "overdue";
  const isDueToday = task.dueDate
    ? new Date(task.dueDate).toDateString() === new Date().toDateString()
    : false;

  const nextStatus = (): TaskStatus => {
    const idx = STATUS_CYCLE.indexOf(task.status);
    return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: isOptimistic ? "#FFFBEB" : "white",
        border: `1.5px solid ${isOverdue && !isOptimistic ? "#FCA5A5" : hovered ? "#CBD5E1" : "#E2E8F0"}`,
        borderRadius: 10,
        padding: "12px 14px",
        display: "flex", flexDirection: "column", gap: 8,
        boxShadow: hovered
          ? "0 4px 12px rgba(0,0,0,0.08)"
          : isOverdue ? "0 0 0 2px #FEE2E2" : "none",
        transition: "all 0.2s ease",
        opacity: isOptimistic ? 0.75 : 1,
        cursor: "default",
        position: "relative",
      }}
    >
      {/* Optimistic indicator */}
      {isOptimistic && (
        <div style={{
          position: "absolute", top: 8, right: 8,
          width: 8, height: 8, borderRadius: "50%",
          background: "#F59E0B",
          boxShadow: "0 0 0 2px #FEF3C7",
          animation: "pulse 1.5s ease-in-out infinite",
        }} />
      )}

      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
        <span style={{
          fontSize: 13, fontWeight: 600, color: "#1E293B",
          lineHeight: 1.4, flex: 1,
        }}>
          {task.title}
        </span>
      </div>

      {/* Assignee + status */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 22, height: 22, borderRadius: "50%",
            background: roleColor + "20",
            border: `2px solid ${roleColor}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: 700, color: roleColor,
            flexShrink: 0,
          }}>
            {(task.assigneeName ?? ROLE_LABELS[task.assigneeRole]).charAt(0).toUpperCase()}
          </div>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>
            {task.assigneeName ?? ROLE_LABELS[task.assigneeRole]}
          </span>
        </div>
        <StatusBadge status={task.status} size="sm" />
      </div>

      {/* Due date */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{
          fontSize: 11,
          color: isOverdue ? "#DC2626" : isDueToday ? "#D97706" : "#94A3B8",
          fontWeight: isOverdue || isDueToday ? 600 : 400,
        }}>
          {isOverdue ? "⚠️ " : isDueToday ? "⏰ " : "📆 "}{dueLabel}
        </span>

        {/* Quick status cycle button */}
        {hovered && !isOptimistic && (
          <button
            onClick={() => updateTaskStatus(task, nextStatus())}
            title={`Mark as ${nextStatus()}`}
            style={{
              fontSize: 10, padding: "3px 8px",
              borderRadius: 6,
              border: "1.5px solid #E2E8F0",
              background: "#F8FAFC", color: "#475569",
              cursor: "pointer", fontWeight: 600,
              transition: "all 0.1s",
            }}
          >
            → {nextStatus().replace("_", " ")}
          </button>
        )}
      </div>

      {/* Notes preview */}
      {task.notes && (
        <p style={{
          fontSize: 11, color: "#94A3B8", margin: 0,
          lineHeight: 1.4,
          overflow: "hidden", textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
        }}>
          {task.notes}
        </p>
      )}
    </div>
  );
};
