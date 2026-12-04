'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CLASSIC, SILLY, SORTS } from '@/lib/sorts';
import { makeArray, runSort } from '@/lib/sorts/engine';
import { blip, fanfare } from '@/lib/sound';

const DEFAULT_SIZE = 32;

/** speed slider (0..100) → steps per second */
const stepsPerSecond = (s: number) => 3 * Math.pow(200, s / 100);

/** the messages are written with emoji; the UI shows them as plain text */
const plain = (s: string) =>
  s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

const sizeFor = (id: string) => SORTS[id].size ?? DEFAULT_SIZE;

export default function App() {
  const [algo, setAlgo] = useState('bubble');
  const [vals, setVals] = useState(() => makeArray(DEFAULT_SIZE, 'random'));
  const [speed, setSpeed] = useState(50);
  const [sound, setSound] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(0);

  const def = SORTS[algo];
  const run = useMemo(() => runSort(SORTS[algo], vals), [algo, vals]);
  const last = run.steps.length - 1;
  const step = run.steps[Math.min(idx, last)];
  const sps = stepsPerSecond(speed);

  const idxRef = useRef(0);
  const live = useRef({ run, speed, sound });
  useEffect(() => {
    live.current = { run, speed, sound };
  });

  const go = (i: number) => {
    idxRef.current = i;
    setIdx(i);
  };

  const shuffle = (id = algo) => {
    setPlaying(false);
    go(0);
    setVals(makeArray(sizeFor(id), 'random'));
  };

  const choose = (id: string) => {
    setAlgo(id);
    shuffle(id);
  };

  const toggle = () => {
    if (playing) return setPlaying(false);
    if (idxRef.current >= last) go(0);
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    let acc = 0;
    let lastBlip = 0;
    const tick = (now: number) => {
      const L = live.current;
      acc += ((now - prev) / 1000) * stepsPerSecond(L.speed);
      prev = now;
      const adv = Math.floor(acc);
      if (adv > 0) {
        acc -= adv;
        const end = L.run.steps.length - 1;
        const ni = Math.min(idxRef.current + adv, end);
        idxRef.current = ni;
        setIdx(ni);
        const tone = L.run.steps[ni].tone;
        if (L.sound && tone !== undefined && now - lastBlip > 35) {
          blip(tone);
          lastBlip = now;
        }
        if (ni >= end) {
          setPlaying(false);
          if (L.sound) fanfare();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // space bar plays / pauses
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const n = run.vals.length;
  const top = Math.max(...run.vals);
  const pos: number[] = [];
  step.order.forEach((id, p) => (pos[id] = p));
  const done = idx >= last;

  return (
    <div className="page" style={{ '--dur': `${Math.min(180, 800 / sps)}ms` } as CSSProperties}>
      <header className="top">
        <h1>SortLab</h1>
        <button className="link" onClick={() => setSound(!sound)}>
          sound: {sound ? 'on' : 'off'}
        </button>
      </header>

      <div className="bars">
        {run.vals.map((v, id) => (
          <div
            key={id}
            className="bar"
            data-mark={step.marks[id] ?? 'idle'}
            style={{ width: `${100 / n}%`, transform: `translateX(${pos[id] * 100}%)` }}
          >
            <div className="fill" style={{ height: `${(v / top) * 100}%` }} />
          </div>
        ))}
      </div>

      <div className="status">
        <span className="msg">{plain(step.msg)}</span>
        <span className="count">
          {step.cmp} comparisons · {step.swp} moves
        </span>
      </div>

      <div className="controls">
        <button className="btn primary" onClick={toggle}>
          {playing ? 'Pause' : done ? 'Replay' : idx > 0 ? 'Resume' : 'Play'}
        </button>
        <button className="btn" onClick={() => shuffle()}>
          Shuffle
        </button>
        <label className="speed">
          Speed
          <input type="range" min={0} max={100} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
        </label>
      </div>

      <nav className="list">
        <Row label="Normal" ids={CLASSIC.map((s) => s.id)} algo={algo} onPick={choose} />
        <Row label="Silly" ids={SILLY.map((s) => s.id)} algo={algo} onPick={choose} />
      </nav>

      <section className="about">
        <h2>{def.name}</h2>
        <p>{def.how}</p>
        <p className="fact">{def.fact}</p>
      </section>
    </div>
  );
}

function Row({ label, ids, algo, onPick }: { label: string; ids: string[]; algo: string; onPick: (id: string) => void }) {
  return (
    <div className="row">
      <span className="row-label">{label}</span>
      <div className="row-items">
        {ids.map((id) => (
          <button key={id} className={`item ${id === algo ? 'on' : ''}`} onClick={() => onPick(id)}>
            {SORTS[id].name.replace(' Sort', '')}
          </button>
        ))}
      </div>
    </div>
  );
}
