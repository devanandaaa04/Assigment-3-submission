import { useMemo } from "react";
import { useStore } from "../store/useStore";
import { applyFilters } from "../utils/filters";
import { PatientWithTasks } from "../types";

/**
 * useFilteredPatients
 *
 * Returns patients with their tasks filtered by the current filter state.
 * Patients with zero matching tasks are still shown (with empty task list)
 * so nurses can see which patients need attention even if filters narrow tasks.
 *
 * Memoised to avoid re-running filter logic on every render.
 */
export function useFilteredPatients(): PatientWithTasks[] {
  const { patientTasksMap, filters, patients } = useStore();

  return useMemo(() => {
    return patients.map((patient) => {
      const entry = patientTasksMap[patient.id];
      if (!entry) return { patient, tasks: [], loading: false, error: null };
      return {
        ...entry,
        tasks: applyFilters(entry.tasks, filters),
      };
    });
  }, [patients, patientTasksMap, filters]);
}

/**
 * useTaskStats
 * 
 * Quick aggregate counts for the header summary bar.
 */
export function useTaskStats() {
  const { patientTasksMap } = useStore();

  return useMemo(() => {
    const allTasks = Object.values(patientTasksMap).flatMap((e) => e.tasks);
    return {
      total: allTasks.length,
      overdue: allTasks.filter((t) => t.status === "overdue").length,
      inProgress: allTasks.filter((t) => t.status === "in_progress").length,
      completed: allTasks.filter((t) => t.status === "completed").length,
    };
  }, [patientTasksMap]);
}
