import type { SortDef } from './engine';
import { bubble, heap, insertion, merge, quick, selection } from './classic';
import { bogo, bouncer, gnome, miracle, pancake, roulette, sleep, stooge, thanos } from './silly';

export const CLASSIC: SortDef[] = [bubble, insertion, selection, quick, merge, heap];
export const SILLY: SortDef[] = [bogo, roulette, thanos, bouncer, sleep, miracle, pancake, stooge, gnome];

export const SORTS: Record<string, SortDef> = Object.fromEntries(
  [...CLASSIC, ...SILLY].map((s) => [s.id, s]),
);
