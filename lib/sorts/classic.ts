import type { SortDef } from './engine';

export const bubble: SortDef = {
  id: 'bubble',
  name: 'Bubble Sort',
  emoji: '🫧',
  silly: false,
  tagline: 'Big ones float to the top',
  how: 'Walk down the line swapping any neighbours that are in the wrong order. Repeat until a whole pass goes by with no swaps.',
  fact: 'In 2007 Barack Obama was asked how to sort a million numbers and joked that bubble sort would be “the wrong way to go.”',
  speed: 1,
  chaos: 1,
  intro: '🫧 Bubbles rising! The biggest values float to the right.',
  run(r) {
    const n = r.n;
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        if (r.cmp(j, j + 1)) {
          r.swap(j, j + 1);
          swapped = true;
        }
      }
      r.done(n - 1 - i);
      if (!swapped) break;
    }
  },
};

export const insertion: SortDef = {
  id: 'insertion',
  name: 'Insertion Sort',
  emoji: '🃏',
  silly: false,
  tagline: 'Like sorting a hand of cards',
  how: 'Take the next item and slide it left until it sits next to something smaller. The left side is always sorted.',
  fact: 'It is super fast on lists that are already almost sorted, which is why real-world sorts like Timsort use it for small chunks.',
  speed: 2,
  chaos: 1,
  intro: '🃏 Picking up cards one by one and slotting them in…',
  run(r) {
    for (let i = 1; i < r.n; i++) {
      let j = i;
      while (j > 0 && r.cmp(j - 1, j, `Where does ${r.v(j)} go?`)) {
        r.swap(j - 1, j, `Slide ${r.v(j)} left`);
        j--;
      }
    }
  },
};

export const selection: SortDef = {
  id: 'selection',
  name: 'Selection Sort',
  emoji: '🎯',
  silly: false,
  tagline: 'Find the smallest, repeat',
  how: 'Scan everything that is left to find the smallest item, then put it at the front. Do that again. And again.',
  fact: 'It never makes more than n − 1 swaps, the fewest of all the classics. It just looks at things a LOT.',
  speed: 1,
  chaos: 1,
  intro: '🎯 Hunting for the smallest one…',
  run(r) {
    for (let i = 0; i < r.n - 1; i++) {
      let m = i;
      for (let j = i + 1; j < r.n; j++) {
        if (r.cmp(m, j, `Smallest so far: ${r.v(m)}. Is ${r.v(j)} smaller?`, { [i]: 'pivot' })) m = j;
      }
      if (m !== i) r.swap(i, m, `${r.v(m)} → front!`);
      r.done(i);
    }
  },
};

export const quick: SortDef = {
  id: 'quick',
  name: 'Quick Sort',
  emoji: '⚡',
  silly: false,
  tagline: 'Pick a pivot, split, conquer',
  how: 'Pick a pivot (yellow). Move everything smaller to its left and bigger to its right. Now the pivot is in its final spot, so do the same for each side.',
  fact: 'Tony Hoare invented it in 1959 while working on a program to translate Russian into English.',
  speed: 5,
  chaos: 2,
  intro: '⚡ Pivot time! Splitting the crowd in two…',
  run(r) {
    const qs = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) return r.done(lo);
      const pivot = { [hi]: 'pivot' as const };
      let p = lo;
      for (let j = lo; j < hi; j++) {
        if (!r.cmp(j, hi, `Is ${r.v(j)} smaller than the pivot ${r.v(hi)}?`, pivot)) {
          if (p !== j) r.swap(p, j, `${r.v(j)} goes to the small side`, pivot);
          p++;
        }
      }
      if (p !== hi) r.swap(p, hi, `Pivot ${r.v(hi)} lands in its spot`);
      r.done(p);
      qs(lo, p - 1);
      qs(p + 1, hi);
    };
    qs(0, r.n - 1);
  },
};

export const merge: SortDef = {
  id: 'merge',
  name: 'Merge Sort',
  emoji: '🧩',
  silly: false,
  tagline: 'Split it up, zip it back',
  how: 'Chop the list in half until every piece is one item, then zip pairs of sorted pieces back together.',
  fact: 'John von Neumann came up with it in 1945, which makes it older than most computers.',
  speed: 4,
  chaos: 1,
  intro: '🧩 Splitting into tiny pieces, then zipping them back together…',
  run(r) {
    const ms = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      ms(lo, mid);
      ms(mid + 1, hi);
      let i = lo;
      let m = mid;
      let j = mid + 1;
      while (i <= m && j <= hi) {
        if (r.cmp(i, j, `Zipping: ${r.v(i)} or ${r.v(j)} first?`)) {
          r.move(j, i, `${r.v(j)} cuts in line`);
          m++;
          j++;
        }
        i++;
      }
    };
    ms(0, r.n - 1);
  },
};

export const heap: SortDef = {
  id: 'heap',
  name: 'Heap Sort',
  emoji: '🏔️',
  silly: false,
  tagline: 'Build a mountain, take the peak',
  how: 'Arrange the list into a “heap” where every parent is bigger than its kids. The biggest is always on top, so move it to the end and fix the heap.',
  fact: 'The list secretly pretends to be a tree: item i has its children at 2i+1 and 2i+2.',
  speed: 4,
  chaos: 2,
  intro: '🏔️ Building a mountain of numbers…',
  run(r) {
    const n = r.n;
    const sift = (size: number, i: number) => {
      for (;;) {
        const l = 2 * i + 1;
        const rr = l + 1;
        let big = i;
        if (l < size && r.cmp(l, big, `Is child ${r.v(l)} bigger than ${r.v(big)}?`)) big = l;
        if (rr < size && r.cmp(rr, big, `Is child ${r.v(rr)} bigger than ${r.v(big)}?`)) big = rr;
        if (big === i) return;
        r.swap(i, big, `${r.v(big)} climbs up`);
        i = big;
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) sift(n, i);
    for (let end = n - 1; end > 0; end--) {
      r.swap(0, end, `🏔️ The peak ${r.v(0)} goes to the end`);
      r.done(end);
      sift(end, 0);
    }
  },
};
