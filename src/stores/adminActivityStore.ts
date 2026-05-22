import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type AdminActivitySeverity = "info" | "success" | "warning" | "danger";

export interface AdminActivityEntry {
  id: string;
  type: string;
  message: string;
  severity: AdminActivitySeverity;
  createdAt: string;
  actor: string;
}

interface AdminActivityStoreState {
  entries: AdminActivityEntry[];
  addEntry: (input: {
    type: string;
    message: string;
    severity?: AdminActivitySeverity;
    actor?: string;
  }) => AdminActivityEntry;
  clearEntries: () => void;
}

const MAX_ENTRIES = 80;
const DEFAULT_ACTOR = "Admin SECPLAN";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `admin-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useAdminActivityStore = create<AdminActivityStoreState>()(
  persist(
    (set) => ({
      entries: [],

      addEntry: ({ type, message, severity = "info", actor = DEFAULT_ACTOR }) => {
        const entry: AdminActivityEntry = {
          id: createId(),
          type,
          message,
          severity,
          createdAt: new Date().toISOString(),
          actor,
        };

        set((state) => ({ entries: [entry, ...state.entries].slice(0, MAX_ENTRIES) }));
        return entry;
      },

      clearEntries: () => set({ entries: [] }),
    }),
    {
      name: "secplan2026::admin-activity",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
