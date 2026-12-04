/**
 * The sorting "engine".
 *
 * Every sort runs instantly on a recorder (Rec) that writes down a list of
 * snapshots. The UI then plays those snapshots back like a flipbook, which
 * makes pause / step / scrub / race mode trivial.
 */

export type Mark = 'cmp' | 'swap' | 'pivot' | 'done' | 'dead' | 'focus' | 'wow';

export interface Step {
  /** item ids, left to right */
  order: number[];
  /** highlight per item id */
  marks: Record<number, Mark>;
  msg: string;
  /** 0..1, pitch of the blip for this step */
  tone?: number;
  cmp: number;
  swp: number;
}

export interface SortDef {
  id: string;
  name: string;
  emoji: string;
  silly: boolean;
  tagline: string;
  how: string;
  fact: string;
  /** 1 (snail) .. 5 (rocket) */
  speed: number;
  /** 1 (calm) .. 5 (total mayhem) */
  chaos: number;
  /** a size that makes this sort fun to watch */
  size?: number;
  intro: string;
  run(r: Rec): void;
}

export interface Run {
  steps: Step[];
  vals: number[];
  cheated: boolean;
}

class GiveUp extends Error {}

export class Rec {
  readonly vals: number[];
  a: number[];
  steps: Step[] = [];
  comparisons = 0;
  swaps = 0;
  /** message shown once the sort is done */
  outro = '';
  limit: number;
  readonly sticky: Record<number, Mark> = {};
  private msg = '';
  private readonly top: number;

  constructor(vals: number[], limit = 15000) {
    this.vals = vals;
    this.a = vals.map((_, i) => i);
    this.limit = limit;
    this.top = Math.max(...vals, 1);
  }

  get n() {
    return this.a.length;
  }

  v(i: number) {
    return this.vals[this.a[i]];
  }

  isDead(i: number) {
    return this.sticky[this.a[i]] === 'dead';
  }

  aliveIdx(): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.n; i++) if (!this.isDead(i)) out.push(i);
    return out;
  }

  /** silent check (records nothing) */
  sorted(): boolean {
    const idx = this.aliveIdx();
    for (let k = 0; k < idx.length - 1; k++) {
      if (this.v(idx[k]) > this.v(idx[k + 1])) return false;
    }
    return true;
  }

  /** marks keyed by index → one recorded frame */
  snap(marks: Record<number, Mark> = {}, msg?: string, toneAt?: number) {
    if (this.steps.length >= this.limit) throw new GiveUp();
    if (msg !== undefined) this.msg = msg;
    const m: Record<number, Mark> = { ...this.sticky };
    for (const k in marks) m[this.a[+k]] = marks[k];
    this.steps.push({
      order: [...this.a],
      marks: m,
      msg: this.msg,
      tone: toneAt === undefined ? undefined : this.v(toneAt) / this.top,
      cmp: this.comparisons,
      swp: this.swaps,
    });
  }

  /** records a comparison; true when a[i] > a[j] */
  cmp(i: number, j: number, msg?: string, extra: Record<number, Mark> = {}) {
    this.comparisons++;
    this.snap(
      { ...extra, [i]: 'cmp', [j]: 'cmp' },
      msg ?? `Is ${this.v(i)} bigger than ${this.v(j)}?`,
      j,
    );
    return this.v(i) > this.v(j);
  }

  swap(i: number, j: number, msg?: string, extra: Record<number, Mark> = {}) {
    [this.a[i], this.a[j]] = [this.a[j], this.a[i]];
    this.swaps++;
    this.snap(
      { ...extra, [i]: 'swap', [j]: 'swap' },
      msg ?? `Swap! ${this.v(i)} ↔ ${this.v(j)}`,
      i,
    );
  }

  /** pull an item out and drop it somewhere else */
  move(from: number, to: number, msg?: string, extra: Record<number, Mark> = {}) {
    const [id] = this.a.splice(from, 1);
    this.a.splice(to, 0, id);
    this.swaps++;
    this.snap({ ...extra, [to]: 'swap' }, msg, to);
  }

  setOrder(ids: number[], msg: string, marks: Record<number, Mark> = {}) {
    this.a = ids;
    this.swaps++;
    this.snap(marks, msg, 0);
  }

  done(i: number) {
    this.sticky[this.a[i]] = 'done';
  }

  kill(i: number) {
    this.sticky[this.a[i]] = 'dead';
  }

  say(msg: string, marks: Record<number, Mark> = {}) {
    this.snap(marks, msg);
  }

  everyone(mark: Mark): Record<number, Mark> {
    const out: Record<number, Mark> = {};
    for (const i of this.aliveIdx()) out[i] = mark;
    return out;
  }
}

export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const rand = (n: number) => Math.floor(Math.random() * n);

export function runSort(def: SortDef, vals: number[]): Run {
  const r = new Rec(vals);
  r.say(def.intro);

  let gaveUp = false;
  try {
    def.run(r);
  } catch (e) {
    if (e instanceof GiveUp) gaveUp = true;
    else throw e;
  }
  r.limit = Infinity;

  const isDeadId = (id: number) => r.sticky[id] === 'dead';
  let cheated = false;

  if (!r.sorted()) {
    cheated = true;
    const alive = r.a.filter((id) => !isDeadId(id)).sort((x, y) => vals[x] - vals[y]);
    const dead = r.a.filter(isDeadId);
    r.a = [...alive, ...dead];
    r.say(
      gaveUp
        ? `😮‍💨 ${def.name} was taking FOREVER… so we secretly sorted it.`
        : '🤫 That didn’t quite work. Quick, nobody look…',
      r.everyone('wow'),
    );
  } else if (r.a.some(isDeadId)) {
    const alive = r.a.filter((id) => !isDeadId(id));
    const dead = r.a.filter(isDeadId);
    r.setOrder([...alive, ...dead], '🧹 Sweeping the leftovers to the side…');
  }

  // victory lap
  const finale = cheated ? '🙈 Shh… it’s sorted now. Totally legit.' : r.outro || '🎉 Sorted!';
  for (const i of r.aliveIdx()) {
    r.done(i);
    r.snap({ [i]: 'wow' }, finale, i);
  }
  r.say(finale);

  return { steps: r.steps, vals, cheated };
}

export type Preset = 'random' | 'reversed' | 'almost';

export function makeArray(n: number, preset: Preset): number[] {
  const base = Array.from({ length: n }, (_, i) => Math.round(((i + 1) / n) * 95) + 5);
  if (preset === 'reversed') return base.reverse();
  if (preset === 'almost') {
    for (let k = 0; k < Math.max(1, Math.floor(n / 8)); k++) {
      const i = rand(n - 1);
      [base[i], base[i + 1]] = [base[i + 1], base[i]];
    }
    return base;
  }
  return shuffle(base);
}
