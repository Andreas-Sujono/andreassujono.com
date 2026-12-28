import { useSyncExternalStore } from 'react';
import type { ProductId } from '../content';

// Shared by the 3D objects and the page panels, so clicking either one updates both.
// `machine` keeps counting past the last cabinet, which lets the arcade row loop.
type Selection = { company: number | null; machine: number; product: ProductId | null };

let selection: Selection = { company: null, machine: 0, product: null };
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function select(patch: Partial<Selection>) {
  selection = { ...selection, ...patch };
  for (const listener of listeners) listener();
}

export const stepMachine = (steps: number) => select({ machine: selection.machine + steps });

export const useSelection = () => useSyncExternalStore(subscribe, () => selection);

export const wrapIndex = (index: number, count: number) => ((index % count) + count) % count;
