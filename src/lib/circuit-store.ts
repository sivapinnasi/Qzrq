import { create } from "zustand";
import { GATE_BY_ID, defaultParams } from "@/lib/gates";
import {
  DEFAULT_MODEL,
  newId,
  qubitBusy,
  type CircuitModel,
  type CircuitOp,
} from "@/lib/qasm";
import type { AccountSnapshot, OjanvuDevice, OjanvuJob } from "@/lib/ojanvu-api";
import type { ProviderId } from "@/lib/quantum-providers";

const STORAGE_KEY = "planck-bench-v1";

type Snapshot = CircuitModel;

type Persisted = {
  model: CircuitModel;
  providerId?: ProviderId;
  apiKeys?: Record<string, string>;
  customUrl?: string;
  customHeader?: "X-API-Key" | "Bearer";
  apiKey: string;
  jobName: string;
  shots: number;
  deviceId: string;
  qasmDraft: string | null;
};

export type CircuitStore = {
  ready: boolean;
  model: CircuitModel;
  past: Snapshot[];
  future: Snapshot[];
  selectedGate: string;
  pending: { qubit: number; column: number } | null;
  selectedOpId: string | null;
  clipboardOp: CircuitOp | null;
  zoom: number;
  savedAt: number | null;
  notice: string | null;
  providerId: ProviderId;
  apiKeys: Record<string, string>;
  customUrl: string;
  customHeader: "X-API-Key" | "Bearer";
  apiKey: string;
  jobName: string;
  shots: number;
  deviceId: string;
  qasmDraft: string | null;
  devices: OjanvuDevice[];
  devicesError: string | null;
  account: AccountSnapshot | null;
  accountError: string | null;
  activeJob: OjanvuJob | null;
  jobPhase: "idle" | "submitting" | "polling" | "done" | "error";
  jobError: string | null;
  history: OjanvuJob[];
  hydrate: () => void;
  setSelectedGate: (gate: string) => void;
  setNotice: (notice: string | null) => void;
  clickCell: (qubit: number, column: number) => void;
  selectOp: (id: string | null) => void;
  placeGate: (gateId: string, qubit: number, column: number) => void;
  moveOp: (opId: string, targetQubit: number, targetColumn: number) => void;
  replaceOp: (opId: string, newGateId: string) => void;
  updateOpQubits: (opId: string, qubits: number[]) => void;
  duplicateOp: (opId: string) => void;
  copySelected: () => void;
  pasteOp: () => void;
  clearCircuit: () => void;
  setZoom: (zoom: number) => void;
  saveCircuit: () => void;
  deleteSelected: () => void;
  updateParam: (id: string, index: number, value: number) => void;
  setQubits: (count: number) => void;
  addColumn: () => void;
  compact: () => void;
  measureAll: () => void;
  loadModel: (model: CircuitModel) => void;
  undo: () => void;
  redo: () => void;
  setProviderId: (providerId: ProviderId) => void;
  setCustomUrl: (url: string) => void;
  setCustomHeader: (header: "X-API-Key" | "Bearer") => void;
  setApiKey: (apiKey: string) => void;
  setJobName: (jobName: string) => void;
  setShots: (shots: number) => void;
  setDeviceId: (deviceId: string) => void;
  setQasmDraft: (draft: string | null) => void;
  setDevices: (devices: OjanvuDevice[], error: string | null) => void;
  setAccount: (account: AccountSnapshot | null, error: string | null) => void;
  setJobState: (patch: Partial<Pick<CircuitStore, "activeJob" | "jobPhase" | "jobError" | "history">>) => void;
};

function cloneModel(model: CircuitModel): CircuitModel {
  return {
    nQubits: model.nQubits,
    nColumns: model.nColumns,
    ops: model.ops.map((op) => ({ ...op, qubits: [...op.qubits], params: [...op.params] })),
  };
}

function persist(state: Persisted) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode */
  }
}

function readPersisted(): Partial<Persisted> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    if (!parsed.model || !Array.isArray(parsed.model.ops)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const useCircuitStore = create<CircuitStore>((set, get) => {
  const commit = (model: CircuitModel, extra?: Partial<CircuitStore>) => {
    const current = get();
    const next = cloneModel(model);
    set({
      model: next,
      past: [...current.past, cloneModel(current.model)].slice(-40),
      future: [],
      pending: null,
      notice: null,
      qasmDraft: null,
      ...extra,
    });
    persist({
      model: next,
      apiKey: current.apiKey,
      jobName: extra?.jobName ?? current.jobName,
      shots: current.shots,
      deviceId: current.deviceId,
      qasmDraft: null,
    });
  };

  return {
    ready: false,
    model: cloneModel(DEFAULT_MODEL),
    past: [],
    future: [],
    selectedGate: "h",
    pending: null,
    selectedOpId: null,
    clipboardOp: null,
    zoom: 1,
    savedAt: null,
    notice: null,
    providerId: "ojanvu",
    apiKeys: {},
    customUrl: "",
    customHeader: "Bearer",
    apiKey: "",
    jobName: "ghz-3",
    shots: 1000,
    deviceId: "auto",
    qasmDraft: null,
    devices: [],
    devicesError: null,
    account: null,
    accountError: null,
    activeJob: null,
    jobPhase: "idle",
    jobError: null,
    history: [],

    hydrate: () => {
      const saved = readPersisted();
      if (!saved?.model) {
        set({ ready: true });
        return;
      }
      const savedProvider = saved.providerId ?? "ojanvu";
      const savedKeys = saved.apiKeys ?? (saved.apiKey ? { [savedProvider]: saved.apiKey } : {});
      set({
        ready: true,
        model: saved.model,
        providerId: savedProvider,
        apiKeys: savedKeys,
        customUrl: saved.customUrl ?? "",
        customHeader: saved.customHeader ?? "Bearer",
        apiKey: savedKeys[savedProvider] ?? saved.apiKey ?? "",
        jobName: saved.jobName ?? "circuit",
        shots: saved.shots ?? 1000,
        deviceId: saved.deviceId ?? "auto",
        qasmDraft: saved.qasmDraft ?? null,
      });
    },

    setSelectedGate: (gate) => set({ selectedGate: gate, pending: null, notice: null }),
    setNotice: (notice) => set({ notice }),

    clickCell: (qubit, column) => {
      const state = get();
      const gate = GATE_BY_ID[state.selectedGate];
      if (!gate) return;
      const occupied = state.model.ops.find((op) => op.column === column && op.qubits.includes(qubit));

      if (state.pending) {
        if (state.pending.qubit === qubit) {
          set({ pending: null, notice: null });
          return;
        }
        const control = state.pending;
        if (qubitBusy(state.model, control.column, qubit)) {
          set({ notice: "That wire is already used in this moment." });
          return;
        }
        const op: CircuitOp = {
          id: newId(),
          gate: state.selectedGate,
          qubits: [control.qubit, qubit],
          params: defaultParams(gate),
          column: control.column,
        };
        commit(
          {
            ...state.model,
            nColumns: Math.max(state.model.nColumns, control.column + 2),
            ops: [...state.model.ops, op],
          },
          { selectedOpId: op.id },
        );
        return;
      }

      if (occupied) {
        set({ selectedOpId: occupied.id, notice: null });
        return;
      }

      if (gate.arity === 2) {
        set({
          pending: { qubit, column },
          selectedOpId: null,
          notice: `${gate.label}: q${qubit} is the control. Click the target wire.`,
        });
        return;
      }

      const op: CircuitOp = {
        id: newId(),
        gate: gate.id,
        qubits: [qubit],
        params: defaultParams(gate),
        column,
      };
      commit(
        {
          ...state.model,
          nColumns: Math.max(state.model.nColumns, column + 2),
          ops: [...state.model.ops, op],
        },
        { selectedOpId: op.id },
      );
    },

    selectOp: (id) => set({ selectedOpId: id }),

    placeGate: (gateId, qubit, column) => {
      const state = get();
      const gate = GATE_BY_ID[gateId];
      if (!gate) return;
      if (qubit < 0 || qubit >= state.model.nQubits || column < 0) return;

      // If cell is occupied, replace single-qubit gate or select
      const occupied = state.model.ops.find((op) => op.column === column && op.qubits.includes(qubit));
      if (occupied) {
        if (occupied.qubits.length === 1 && gate.arity === 1) {
          const updated: CircuitOp = {
            ...occupied,
            gate: gate.id,
            params: defaultParams(gate),
          };
          commit(
            { ...state.model, ops: state.model.ops.map((o) => (o.id === occupied.id ? updated : o)) },
            { selectedOpId: updated.id, selectedGate: gate.id },
          );
          return;
        }
        set({ notice: "Target wire is already occupied in this column." });
        return;
      }

      if (gate.arity === 2) {
        if (state.model.nQubits < 2) {
          set({ notice: "Add at least 2 qubits to place a multi-qubit gate." });
          return;
        }
        // Pick nearest free wire for target, or enter pending mode if none
        const candidates = [qubit + 1, qubit - 1].filter((q) => q >= 0 && q < state.model.nQubits);
        const freeTarget = candidates.find((q) => !qubitBusy(state.model, column, q));
        if (freeTarget === undefined) {
          set({
            selectedGate: gate.id,
            pending: { qubit, column },
            selectedOpId: null,
            notice: `${gate.label}: q${qubit} is control. Click a free target wire.`,
          });
          return;
        }
        const op: CircuitOp = {
          id: newId(),
          gate: gate.id,
          qubits: [qubit, freeTarget],
          params: defaultParams(gate),
          column,
        };
        commit(
          {
            ...state.model,
            nColumns: Math.max(state.model.nColumns, column + 2),
            ops: [...state.model.ops, op],
          },
          { selectedOpId: op.id, selectedGate: gate.id },
        );
        return;
      }

      const op: CircuitOp = {
        id: newId(),
        gate: gate.id,
        qubits: [qubit],
        params: defaultParams(gate),
        column,
      };
      commit(
        {
          ...state.model,
          nColumns: Math.max(state.model.nColumns, column + 2),
          ops: [...state.model.ops, op],
        },
        { selectedOpId: op.id, selectedGate: gate.id },
      );
    },

    moveOp: (opId, targetQubit, targetColumn) => {
      const state = get();
      const op = state.model.ops.find((o) => o.id === opId);
      if (!op) return;
      if (targetColumn < 0 || targetQubit < 0 || targetQubit >= state.model.nQubits) return;

      const deltaQ = targetQubit - op.qubits[0]!;
      const nextQubits = op.qubits.map((q) => q + deltaQ);
      if (nextQubits.some((q) => q < 0 || q >= state.model.nQubits)) {
        set({ notice: "Cannot move gate outside qubit range." });
        return;
      }

      const collision = state.model.ops.some(
        (other) =>
          other.id !== opId &&
          other.column === targetColumn &&
          other.qubits.some((q) => nextQubits.includes(q)),
      );
      if (collision) {
        set({ notice: "Target slot is already occupied." });
        return;
      }

      commit(
        {
          ...state.model,
          nColumns: Math.max(state.model.nColumns, targetColumn + 2),
          ops: state.model.ops.map((o) =>
            o.id === opId ? { ...o, qubits: nextQubits, column: targetColumn } : o,
          ),
        },
        { selectedOpId: opId },
      );
    },

    replaceOp: (opId, newGateId) => {
      const state = get();
      const op = state.model.ops.find((o) => o.id === opId);
      const gate = GATE_BY_ID[newGateId];
      if (!op || !gate) return;
      if (op.qubits.length !== gate.arity) {
        set({ notice: `Cannot replace a ${op.qubits.length}-qubit gate with ${gate.label}.` });
        return;
      }
      commit(
        {
          ...state.model,
          ops: state.model.ops.map((o) =>
            o.id === opId ? { ...o, gate: gate.id, params: defaultParams(gate) } : o,
          ),
        },
        { selectedOpId: opId },
      );
    },

    updateOpQubits: (opId, qubits) => {
      const state = get();
      const op = state.model.ops.find((o) => o.id === opId);
      if (!op) return;
      if (new Set(qubits).size !== qubits.length) {
        set({ notice: "Control and target qubits must be distinct." });
        return;
      }
      if (qubits.some((q) => q < 0 || q >= state.model.nQubits)) return;
      const collision = state.model.ops.some(
        (other) =>
          other.id !== opId &&
          other.column === op.column &&
          other.qubits.some((q) => qubits.includes(q)),
      );
      if (collision) {
        set({ notice: "Selected qubit is already busy in this column." });
        return;
      }
      commit(
        {
          ...state.model,
          ops: state.model.ops.map((o) => (o.id === opId ? { ...o, qubits } : o)),
        },
        { selectedOpId: opId },
      );
    },

    duplicateOp: (opId) => {
      const state = get();
      const op = state.model.ops.find((o) => o.id === opId);
      if (!op) return;
      let col = op.column + 1;
      while (
        state.model.ops.some(
          (other) => other.column === col && other.qubits.some((q) => op.qubits.includes(q)),
        )
      ) {
        col += 1;
      }
      const copy: CircuitOp = {
        ...op,
        id: newId(),
        qubits: [...op.qubits],
        params: [...op.params],
        column: col,
      };
      commit(
        {
          ...state.model,
          nColumns: Math.max(state.model.nColumns, col + 2),
          ops: [...state.model.ops, copy],
        },
        { selectedOpId: copy.id },
      );
    },

    copySelected: () => {
      const state = get();
      const op = state.model.ops.find((o) => o.id === state.selectedOpId);
      if (!op) return;
      set({ clipboardOp: { ...op, qubits: [...op.qubits], params: [...op.params] }, notice: "Gate copied." });
    },

    pasteOp: () => {
      const state = get();
      const clip = state.clipboardOp;
      if (!clip) return;
      let col = clip.column + 1;
      while (
        state.model.ops.some(
          (other) => other.column === col && other.qubits.some((q) => clip.qubits.includes(q)),
        )
      ) {
        col += 1;
      }
      const pasted: CircuitOp = {
        ...clip,
        id: newId(),
        qubits: [...clip.qubits],
        params: [...clip.params],
        column: col,
      };
      commit(
        {
          ...state.model,
          nColumns: Math.max(state.model.nColumns, col + 2),
          ops: [...state.model.ops, pasted],
        },
        { selectedOpId: pasted.id },
      );
    },

    clearCircuit: () => {
      const state = get();
      commit({ ...state.model, ops: [] }, { selectedOpId: null });
    },

    setZoom: (zoom) => set({ zoom: Math.min(1.6, Math.max(0.6, Math.round(zoom * 100) / 100)) }),

    saveCircuit: () => {
      const state = get();
      persist({
        model: state.model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
      set({ savedAt: Date.now(), notice: "Circuit saved locally." });
    },

    deleteSelected: () => {
      const state = get();
      if (!state.selectedOpId) return;
      commit(
        { ...state.model, ops: state.model.ops.filter((op) => op.id !== state.selectedOpId) },
        { selectedOpId: null },
      );
    },

    updateParam: (id, index, value) => {
      const state = get();
      commit({
        ...state.model,
        ops: state.model.ops.map((op) => {
          if (op.id !== id) return op;
          const params = [...op.params];
          params[index] = value;
          return { ...op, params };
        }),
      });
    },

    setQubits: (count) => {
      const state = get();
      const nQubits = Math.min(16, Math.max(1, count));
      commit({
        ...state.model,
        nQubits,
        ops: state.model.ops.filter((op) => op.qubits.every((q) => q < nQubits)),
      });
    },

    addColumn: () => {
      const state = get();
      commit({ ...state.model, nColumns: state.model.nColumns + 1 });
    },

    compact: () => {
      const state = get();
      const used = [...new Set(state.model.ops.map((op) => op.column))].sort((a, b) => a - b);
      const map = new Map(used.map((column, index) => [column, index]));
      commit({
        ...state.model,
        nColumns: Math.max(6, used.length + 2),
        ops: state.model.ops.map((op) => ({ ...op, column: map.get(op.column) ?? op.column })),
      });
    },

    measureAll: () => {
      const state = get();
      const column =
        state.model.ops.reduce((max, op) => Math.max(max, op.column), -1) + 1;
      const ops = state.model.ops.filter((op) => op.gate !== "measure");
      for (let q = 0; q < state.model.nQubits; q += 1) {
        ops.push({ id: newId(), gate: "measure", qubits: [q], params: [], column });
      }
      commit({ ...state.model, nColumns: Math.max(state.model.nColumns, column + 2), ops });
    },

    loadModel: (model) => {
      commit(cloneModel(model), { selectedOpId: null });
    },

    undo: () => {
      const state = get();
      const previous = state.past[state.past.length - 1];
      if (!previous) return;
      const model = cloneModel(previous);
      set({
        model,
        past: state.past.slice(0, -1),
        future: [cloneModel(state.model), ...state.future].slice(0, 40),
        pending: null,
        selectedOpId: null,
        qasmDraft: null,
      });
      persist({
        model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: null,
      });
    },

    redo: () => {
      const state = get();
      const next = state.future[0];
      if (!next) return;
      const model = cloneModel(next);
      set({
        model,
        future: state.future.slice(1),
        past: [...state.past, cloneModel(state.model)].slice(-40),
        pending: null,
        selectedOpId: null,
        qasmDraft: null,
      });
      persist({
        model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: null,
      });
    },

    setProviderId: (providerId) => {
      const state = get();
      const nextKey = state.apiKeys[providerId] ?? "";
      set({ providerId, apiKey: nextKey, deviceId: "auto", account: null, accountError: null, jobError: null });
      persist({
        model: state.model,
        providerId,
        apiKeys: state.apiKeys,
        customUrl: state.customUrl,
        customHeader: state.customHeader,
        apiKey: nextKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: "auto",
        qasmDraft: state.qasmDraft,
      });
    },

    setCustomUrl: (customUrl) => {
      set({ customUrl });
      const state = get();
      persist({
        model: state.model,
        providerId: state.providerId,
        apiKeys: state.apiKeys,
        customUrl,
        customHeader: state.customHeader,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setCustomHeader: (customHeader) => {
      set({ customHeader });
      const state = get();
      persist({
        model: state.model,
        providerId: state.providerId,
        apiKeys: state.apiKeys,
        customUrl: state.customUrl,
        customHeader,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setApiKey: (apiKey) => {
      const state = get();
      const apiKeys = { ...state.apiKeys, [state.providerId]: apiKey };
      set({ apiKey, apiKeys, account: null, accountError: null });
      persist({
        model: state.model,
        providerId: state.providerId,
        apiKeys,
        customUrl: state.customUrl,
        customHeader: state.customHeader,
        apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setJobName: (jobName) => {
      set({ jobName });
      const state = get();
      persist({
        model: state.model,
        apiKey: state.apiKey,
        jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setShots: (shots) => {
      set({ shots });
      const state = get();
      persist({
        model: state.model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots,
        deviceId: state.deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setDeviceId: (deviceId) => {
      set({ deviceId });
      const state = get();
      persist({
        model: state.model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId,
        qasmDraft: state.qasmDraft,
      });
    },

    setQasmDraft: (qasmDraft) => {
      set({ qasmDraft });
      const state = get();
      persist({
        model: state.model,
        apiKey: state.apiKey,
        jobName: state.jobName,
        shots: state.shots,
        deviceId: state.deviceId,
        qasmDraft,
      });
    },

    setDevices: (devices, devicesError) => set({ devices, devicesError }),
    setAccount: (account, accountError) => set({ account, accountError }),
    setJobState: (patch) => set(patch),
  };
});
