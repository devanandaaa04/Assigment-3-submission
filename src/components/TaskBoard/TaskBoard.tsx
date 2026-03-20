import React, { useEffect } from "react";
import { useStore } from "../../store/useStore";
import { FilterBar } from "../FilterBar/FilterBar";
import { PatientRow } from "../PatientRow/PatientRow";
import { AddTaskModal } from "../AddTaskModal/AddTaskModal";
import { ToastContainer } from "../ErrorToast/ToastContainer";
import { useFilteredPatients, useTaskStats } from "../../hooks/useFilteredPatients";

export const TaskBoard: React.FC = () => {
  const { fetchPatients, patientsLoading, patientsError, fetchPatientTasks, patients } = useStore();
  const filteredPatients = useFilteredPatients();
  const stats = useTaskStats();

  useEffect(() => {
    fetchPatients();
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F1F5F9",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>
      {/* Header */}
      <header style={{
        background: "white",
        borderBottom: "1.5px solid #E2E8F0",
        padding: "0 32px",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{
          maxWidth: 1400,
          margin: "0 auto",
          display: "flex", alignItems: "center", gap: 20,
          padding: "14px 0",
        }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #3B82F6, #6366F1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18,
            }}>
              🩺
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: "#1E293B", letterSpacing: "-0.01em" }}>
                Jano Dialysis
              </div>
              <div style={{ fontSize: 11, color: "#94A3B8", fontWeight: 500 }}>
                Care Plan Taskboard
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div style={{
            marginLeft: "auto",
            display: "flex", gap: 20, alignItems: "center",
          }}>
            {[
              { label: "Total Tasks", value: stats.total, color: "#64748B" },
              { label: "Overdue", value: stats.overdue, color: "#DC2626" },
              { label: "In Progress", value: stats.inProgress, color: "#2563EB" },
              { label: "Completed", value: stats.completed, color: "#16A34A" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "right" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1 }}>
                  {value}
                </div>
                <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {label}
                </div>
              </div>
            ))}

            {/* Refresh */}
            <button
              onClick={() => fetchPatients()}
              disabled={patientsLoading}
              title="Refresh all data"
              style={{
                marginLeft: 8,
                width: 34, height: 34, borderRadius: 8,
                border: "1.5px solid #E2E8F0", background: "white",
                cursor: patientsLoading ? "not-allowed" : "pointer",
                fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center",
                color: "#64748B",
                animation: patientsLoading ? "spin 1s linear infinite" : "none",
              }}
            >
              🔄
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 32px" }}>
        {/* Filter bar */}
        <div style={{ marginBottom: 20 }}>
          <FilterBar />
        </div>

        {/* Column labels */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr 1fr 1fr",
          gap: 0, marginBottom: 8,
          paddingLeft: 0,
        }}>
          <div /> {/* patient info spacer — PatientRow doesn't use this layout, just for alignment hint */}
        </div>

        {/* Loading state */}
        {patientsLoading && (
          <div style={{
            textAlign: "center", padding: 60,
            color: "#94A3B8", fontSize: 14,
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            Loading patient data...
          </div>
        )}

        {/* Global error */}
        {patientsError && !patientsLoading && (
          <div style={{
            background: "#FEF2F2", border: "1.5px solid #FCA5A5",
            borderRadius: 12, padding: "16px 20px",
            color: "#DC2626", fontSize: 14, fontWeight: 500,
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <div>
              <strong>Failed to load patients</strong>
              <p style={{ margin: "4px 0 0", fontSize: 12, fontWeight: 400 }}>{patientsError}</p>
            </div>
            <button
              onClick={() => fetchPatients()}
              style={{
                marginLeft: "auto", padding: "6px 14px",
                borderRadius: 8, border: "1.5px solid #FCA5A5",
                background: "white", cursor: "pointer",
                fontSize: 12, fontWeight: 600, color: "#DC2626",
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Patient rows */}
        {!patientsLoading && !patientsError && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {filteredPatients.length === 0 ? (
              <div style={{
                textAlign: "center", padding: 60,
                color: "#94A3B8", fontSize: 14,
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
                No patients match the current filters
              </div>
            ) : (
              filteredPatients.map((data) => (
                <PatientRow key={data.patient.id} data={data} />
              ))
            )}
          </div>
        )}
      </main>

      {/* Modals & toasts */}
      <AddTaskModal />
      <ToastContainer />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        * { box-sizing: border-box; }
        button { font-family: inherit; }
        input, select, textarea { font-family: inherit; }
      `}</style>
    </div>
  );
};
