/**
 * Store Zustand central de predicciones.
 * Persistencia via localStorage. Soporta autosave + lock.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MATCHES } from "@data/worldcup/matches";

export interface MatchPredictionEntry {
  matchId: string;
  homeScore: number | null;
  awayScore: number | null;
  /** Forma en que se completó: manual | random | probability */
  source?: "manual" | "random" | "probability";
}

export interface GroupPredictionEntry {
  groupCode: string;
  firstPlaceTeamId: string | null;
  secondPlaceTeamId: string | null;
}

export interface UserPredictionState {
  participantId: string | null;
  characterId: string | null;
  predictions: Record<string, MatchPredictionEntry>; // key: matchId
  groupPredictions: Record<string, GroupPredictionEntry>; // key: groupCode
  confirmedAt?: string;
  isLocked: boolean;
}

interface PredictionStoreState extends UserPredictionState {
  // Mutations
  selectCharacter: (characterId: string, participantId: string) => void;
  setPrediction: (entry: MatchPredictionEntry) => void;
  setGroupPrediction: (entry: GroupPredictionEntry) => void;
  setManyPredictions: (entries: MatchPredictionEntry[]) => void;
  clearMatch: (matchId: string) => void;
  clearAll: () => void;
  confirmAll: () => void;
  /** F08 — Admin libera el cartón después de aprobar una solicitud. */
  unlockForEdit: () => void;
  reset: () => void;
  getMatchPrediction: (matchId: string) => MatchPredictionEntry | undefined;
  getGroupPrediction: (groupCode: string) => GroupPredictionEntry | undefined;
  filledCount: () => number;
}

function createDefaultMatchPredictions(): Record<string, MatchPredictionEntry> {
  return Object.fromEntries(
    MATCHES.map((match) => [
      match.id,
      {
        matchId: match.id,
        homeScore: 0,
        awayScore: 0,
        source: "manual" as const,
      },
    ]),
  );
}

function withDefaultMatchPredictions(
  predictions: Record<string, MatchPredictionEntry> = {},
): Record<string, MatchPredictionEntry> {
  const next = createDefaultMatchPredictions();

  for (const match of MATCHES) {
    const entry = predictions[match.id];
    if (!entry) continue;

    next[match.id] = {
      matchId: match.id,
      homeScore: entry.homeScore ?? 0,
      awayScore: entry.awayScore ?? 0,
      source: entry.source ?? "manual",
    };
  }

  return next;
}

function resetPersistedPredictionsToZero(
  state: Partial<UserPredictionState>,
): UserPredictionState {
  return {
    ...initialState,
    ...state,
    predictions: createDefaultMatchPredictions(),
    groupPredictions: {},
    confirmedAt: undefined,
    isLocked: false,
  };
}

function normalizePredictionEntry(entry: MatchPredictionEntry): MatchPredictionEntry {
  return {
    ...entry,
    homeScore: entry.homeScore ?? 0,
    awayScore: entry.awayScore ?? 0,
  };
}

const initialState: UserPredictionState = {
  participantId: null,
  characterId: null,
  predictions: createDefaultMatchPredictions(),
  groupPredictions: {},
  confirmedAt: undefined,
  isLocked: false,
};

export const usePredictionStore = create<PredictionStoreState>()(
  persist(
    (set, get) => ({
      ...initialState,

      selectCharacter: (characterId, participantId) => {
        if (get().isLocked) return;
        set({ characterId, participantId });
      },

      setPrediction: (entry) => {
        if (get().isLocked) return;
        set((state) => ({
          predictions: {
            ...state.predictions,
            [entry.matchId]: normalizePredictionEntry(entry),
          },
        }));
      },

      setGroupPrediction: (entry) => {
        if (get().isLocked) return;
        set((state) => ({
          groupPredictions: {
            ...state.groupPredictions,
            [entry.groupCode]: { ...entry },
          },
        }));
      },

      setManyPredictions: (entries) => {
        if (get().isLocked) return;
        set((state) => {
          const next = { ...state.predictions };
          for (const e of entries) {
            next[e.matchId] = normalizePredictionEntry(e);
          }
          return { predictions: next };
        });
      },

      clearMatch: (matchId) => {
        if (get().isLocked) return;
        set((state) => ({
          predictions: {
            ...state.predictions,
            [matchId]: { matchId, homeScore: 0, awayScore: 0, source: "manual" },
          },
        }));
      },

      clearAll: () => {
        if (get().isLocked) return;
        set({
          predictions: createDefaultMatchPredictions(),
          groupPredictions: {},
        });
      },

      confirmAll: () => {
        set({
          confirmedAt: new Date().toISOString(),
          isLocked: true,
        });
      },

      /**
       * F08 — Libera el cartón para edición tras aprobación admin.
       * No borra predicciones: sólo permite re-editar. El usuario debe
       * confirmar de nuevo cuando termine.
       */
      unlockForEdit: () => {
        set({ isLocked: false, confirmedAt: undefined });
      },

      reset: () => set({ ...initialState, predictions: createDefaultMatchPredictions() }),

      getMatchPrediction: (matchId) => get().predictions[matchId],
      getGroupPrediction: (groupCode) => get().groupPredictions[groupCode],

      filledCount: () => {
        return Object.values(get().predictions).filter(
          (p) => p.homeScore !== null && p.awayScore !== null,
        ).length;
      },
    }),
    {
      name: "secplan2026::predictions",
      storage: createJSONStorage(() => localStorage),
      version: 3,
      migrate: (persistedState) => {
        const state = persistedState as Partial<UserPredictionState>;
        return resetPersistedPredictionsToZero(state);
      },
    },
  ),
);
