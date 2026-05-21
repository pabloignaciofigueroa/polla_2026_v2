/**
 * F08 — Bandeja de solicitudes de desbloqueo.
 *
 * Flujo:
 *   1. Usuario con cartón bloqueado abre RequestUnlockModal y envía
 *      justificación → se crea un ResetRequest en estado `pendiente`.
 *   2. Admin ve la cola en ResetRequestsPanel.
 *   3. Admin aprueba (libera predicciones del usuario) o rechaza.
 *   4. Todo queda registrado con timestamp; nada se borra.
 *
 * Persistencia en localStorage compartido (mock V1). Para V2 basta
 * cambiar el backend a Supabase como ya hace el resto del proyecto.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";

export type ResetRequestStatus = "pendiente" | "aprobada" | "rechazada";

export interface ResetRequest {
  id: string;
  participantId: string;
  participantName: string;
  characterId?: string | null;
  reason: string;
  status: ResetRequestStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: "admin";
  resolvedNote?: string;
  /** Estado del cartón cuando se solicitó (snapshot, sólo informativo). */
  snapshot?: {
    filledCount: number;
    totalMatches: number;
  };
}

interface ResetRequestStoreState {
  requests: ResetRequest[];
  submit: (input: {
    participantId: string;
    participantName: string;
    characterId?: string | null;
    reason: string;
    snapshot?: ResetRequest["snapshot"];
  }) => ResetRequest;
  approve: (id: string, note?: string) => void;
  reject: (id: string, note?: string) => void;
  pendingByParticipant: (participantId: string) => ResetRequest | undefined;
  pendingCount: () => number;
  clearAll: () => void;
}

export const useResetRequestStore = create<ResetRequestStoreState>()(
  persist(
    (set, get) => ({
      requests: [],

      submit: ({ participantId, participantName, characterId, reason, snapshot }) => {
        const req: ResetRequest = {
          id: `REQ-${nanoid(6).toUpperCase()}`,
          participantId,
          participantName,
          characterId: characterId ?? null,
          reason: reason.trim(),
          status: "pendiente",
          createdAt: new Date().toISOString(),
          snapshot,
        };
        set((s) => ({ requests: [req, ...s.requests] }));
        return req;
      },

      approve: (id, note) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: "aprobada",
                  resolvedAt: new Date().toISOString(),
                  resolvedBy: "admin",
                  resolvedNote: note?.trim() || undefined,
                }
              : r,
          ),
        }));
      },

      reject: (id, note) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: "rechazada",
                  resolvedAt: new Date().toISOString(),
                  resolvedBy: "admin",
                  resolvedNote: note?.trim() || undefined,
                }
              : r,
          ),
        }));
      },

      pendingByParticipant: (participantId) =>
        get().requests.find(
          (r) => r.participantId === participantId && r.status === "pendiente",
        ),

      pendingCount: () =>
        get().requests.filter((r) => r.status === "pendiente").length,

      clearAll: () => set({ requests: [] }),
    }),
    {
      name: "secplan2026::reset-requests",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);
