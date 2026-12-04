# SortLab

A small sorting visualizer. Pick a sort, press Play.

**Normal:** Bubble, Insertion, Selection, Quick, Merge, Heap

**Silly:** Bogo (shuffle until sorted), Roulette (random pairs, swap if wrong), Thanos (delete half until sorted), Bouncer (kick out anyone too short), Sleep, Miracle (wait for cosmic rays), Pancake, Stooge, Gnome

```bash
npm install
npm run dev
```

## How it works

Each sort in `lib/sorts/` runs instantly against a recorder (`Rec` in `engine.ts`) that saves a snapshot for every comparison and swap. The page just plays those snapshots back, so pause and replay are free.
