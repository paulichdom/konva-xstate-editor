import { atom } from 'jotai';
import { FloorPlan, FloorPlanItem } from '../types';

export const floorPlanAtom = atom<FloorPlan | null>(null);

export const itemsAtom = atom(
  (get) => get(floorPlanAtom)?.items || [],
  (get, set, update: FloorPlanItem[] | ((prev: FloorPlanItem[]) => FloorPlanItem[])) => {
    const currentPlan = get(floorPlanAtom);
    if (!currentPlan) return;

    const newItems = typeof update === 'function'
      ? update(currentPlan.items)
      : update;

    set(floorPlanAtom, { ...currentPlan, items: newItems });
  }
);

// Derived atom for selection? Or maybe just keep selection in xState context?
// Let's keep selection mainly in xState for interaction logic, but maybe sync here if needed.
// For now, let's just stick to data in Jotai.
