import React, { useEffect } from "react";
import { useStore } from "../../store/useStore";

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 2000,
      display: "flex", flexDirection: "column", gap: 8,
      pointerEvents: "none",
    }}>
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
};

interface ToastProps {
  id: string;
  message: string;
  type: "error" | "success";
  onDismiss: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ id, message, type, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), 5000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const isError = type === "error";

  return (
    <div
      style={{
        pointerEvents: "all",
        display: "flex", alignItems: "flex-start", gap: 10,
        padding: "12px 16px", borderRadius: 10,
        background: isError ? "#FEF2F2" : "#F0FDF4",
        border: `1.5px solid ${isError ? "#FCA5A5" : "#86EFAC"}`,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        maxWidth: 360,
        animation: "slideIn 0.2s ease",
      }}
    >
      <span style={{ fontSize: 16, flexShrink: 0 }}>{isError ? "⚠️" : "✅"}</span>
      <p style={{
        margin: 0, fontSize: 12, lineHeight: 1.5,
        color: isError ? "#DC2626" : "#16A34A",
        fontWeight: 500, flex: 1,
      }}>
        {message}
      </p>
      <button
        onClick={() => onDismiss(id)}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: isError ? "#FCA5A5" : "#86EFAC", fontSize: 14,
          padding: 0, flexShrink: 0,
        }}
      >
        ✕
      </button>
    </div>
  );
};
