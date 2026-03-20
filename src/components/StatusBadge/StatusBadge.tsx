import React from "react";
import { TaskStatus } from "../../types";
import { STATUS_LABELS, STATUS_COLORS } from "../../utils/filters";

interface Props {
  status: TaskStatus;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<Props> = ({ status, size = "md" }) => {
  const colors = STATUS_COLORS[status] ?? STATUS_COLORS["in_progress"];
  const label = STATUS_LABELS[status] ?? status;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: colors.bg,
        color: colors.text,
        borderRadius: 20,
        fontWeight: 600,
        fontSize: size === "sm" ? 11 : 12,
        padding: size === "sm" ? "2px 8px" : "3px 10px",
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6, height: 6,
          borderRadius: "50%",
          background: colors.dot,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
};
