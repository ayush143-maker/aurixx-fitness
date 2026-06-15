import { create } from "zustand";
import { Exercise } from "@/types/database.types";

export interface ActiveSetEntry {
  id: string;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps: string;
  weight: string;
  isWarmup: boolean;
  completed: boolean;
}

export interface ActiveExerciseBlock {
  exercise: Exercise;
  sets: ActiveSetEntry[];
}

interface WorkoutSessionState {
  isActive: boolean;
  sessionId: string | null;
  planId: string | null;
  name: string;
  startedAt: number | null;
  blocks: ActiveExerciseBlock[];
  startSession: (params: { sessionId: string; planId: string | null; name: string }) => void;
  addExerciseBlock: (exercise: Exercise, targetSets: number, targetReps: number, targetWeight: number | null) => void;
  removeExerciseBlock: (exerciseId: string) => void;
  addSet: (exerciseId: string) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  updateSet: (exerciseId: string, setId: string, updates: Partial<ActiveSetEntry>) => void;
  toggleSetCompleted: (exerciseId: string, setId: string) => void;
  endSession: () => void;
}

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `set_${Date.now()}_${idCounter}`;
}

export const useWorkoutSessionStore = create<WorkoutSessionState>((set, get) => ({
  isActive: false,
  sessionId: null,
  planId: null,
  name: "",
  startedAt: null,
  blocks: [],

  startSession: ({ sessionId, planId, name }) => {
    set({ isActive: true, sessionId, planId, name, startedAt: Date.now(), blocks: [] });
  },

  addExerciseBlock: (exercise, targetSets, targetReps, targetWeight) => {
    const existing = get().blocks.find((b) => b.exercise.id === exercise.id);
    if (existing) return;
    const sets: ActiveSetEntry[] = Array.from({ length: Math.max(targetSets, 1) }, (_, i) => ({
      id: nextId(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      setNumber: i + 1,
      reps: targetReps ? String(targetReps) : "",
      weight: targetWeight != null ? String(targetWeight) : "",
      isWarmup: false,
      completed: false
    }));
    set((state) => ({ blocks: [...state.blocks, { exercise, sets }] }));
  },

  removeExerciseBlock: (exerciseId) => {
    set((state) => ({ blocks: state.blocks.filter((b) => b.exercise.id !== exerciseId) }));
  },

  addSet: (exerciseId) => {
    set((state) => ({
      blocks: state.blocks.map((b) => {
        if (b.exercise.id !== exerciseId) return b;
        const last = b.sets[b.sets.length - 1];
        const newSet: ActiveSetEntry = {
          id: nextId(),
          exerciseId,
          exerciseName: b.exercise.name,
          setNumber: b.sets.length + 1,
          reps: last?.reps ?? "",
          weight: last?.weight ?? "",
          isWarmup: false,
          completed: false
        };
        return { ...b, sets: [...b.sets, newSet] };
      })
    }));
  },

  removeSet: (exerciseId, setId) => {
    set((state) => ({
      blocks: state.blocks.map((b) => {
        if (b.exercise.id !== exerciseId) return b;
        const filtered = b.sets.filter((s) => s.id !== setId);
        return { ...b, sets: filtered.map((s, i) => ({ ...s, setNumber: i + 1 })) };
      })
    }));
  },

  updateSet: (exerciseId, setId, updates) => {
    set((state) => ({
      blocks: state.blocks.map((b) => {
        if (b.exercise.id !== exerciseId) return b;
        return { ...b, sets: b.sets.map((s) => (s.id === setId ? { ...s, ...updates } : s)) };
      })
    }));
  },

  toggleSetCompleted: (exerciseId, setId) => {
    set((state) => ({
      blocks: state.blocks.map((b) => {
        if (b.exercise.id !== exerciseId) return b;
        return {
          ...b,
          sets: b.sets.map((s) => (s.id === setId ? { ...s, completed: !s.completed } : s))
        };
      })
    }));
  },

  endSession: () => {
    set({ isActive: false, sessionId: null, planId: null, name: "", startedAt: null, blocks: [] });
  }
}));
