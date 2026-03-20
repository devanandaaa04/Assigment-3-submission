import React from "react";
import { useStore } from "../../store/useStore";
import { ROLE_LABELS, ROLE_COLORS } from "../../utils/filters";
import { Role, TimeFilter } from "../../types";

const TIME_OPTIONS: { value: TimeFilter; label: string; emoji: string }[] = [
  { value: "all", label: "All Time", emoji: "📅" },
  { value: "overdue", label: "Overdue", emoji: "🔴" },
  { value: "due_today", label: "Due Today", emoji: "🟡" },
  { value: "upcoming", label: "Upcoming", emoji: "🟢" },
];

const ROLE_OPTIONS: { value: Role | "all"; label: string }[] = [
  { value: "all", label: "All Roles" },
  { value: "nurse", label: "Nurse" },
  { value: "dietician", label: "Dietician" },
  { value: "social_worker", label: "Social Worker" },
];

export const FilterBar: React.FC = () => {
  const { filters, setFilters } = useStore();

  const chipBase: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "6px 14px", borderRadius: 20,
    fontSize: 13, fontWeight: 500, cursor: "pointer",
    border: "1.5px solid transparent",
    transition: "all 0.15s ease",
    userSelect: "none",
  };

  return (
    <div style={{
      background: "white",
      borderRadius: 12,
      padding: "14px 20px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
      display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center",
    }}>
      {/* Search */}
      <div style={{ position: "relative", flexGrow: 1, minWidth: 180 }}>
        <span style={{
          position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
          fontSize: 15, color: "#94A3B8",
        }}>🔍</span>
        <input
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          style={{
            width: "100%", padding: "7px 12px 7px 32px",
            borderRadius: 8, border: "1.5px solid #E2E8F0",
            fontSize: 13, outline: "none", color: "#1E293B",
            background: "#F8FAFC", boxSizing: "border-box",
          }}
        />
      </div>

      {/* Role filter */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {ROLE_OPTIONS.map(({ value, label }) => {
          const active = filters.role === value;
          const color = value !== "all" ? ROLE_COLORS[value] : "#64748B";
          return (
            <button
              key={value}
              onClick={() => setFilters({ role: value })}
              style={{
                ...chipBase,
                background: active ? color : "#F8FAFC",
                color: active ? "white" : "#64748B",
                borderColor: active ? color : "#E2E8F0",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 28, background: "#E2E8F0" }} />

      {/* Time filter */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {TIME_OPTIONS.map(({ value, label, emoji }) => {
          const active = filters.time === value;
          return (
            <button
              key={value}
              onClick={() => setFilters({ time: value })}
              style={{
                ...chipBase,
                background: active ? "#1E293B" : "#F8FAFC",
                color: active ? "white" : "#64748B",
                borderColor: active ? "#1E293B" : "#E2E8F0",
              }}
            >
              <span>{emoji}</span> {label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
