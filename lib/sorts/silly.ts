import { rand, shuffle, type Mark, type Rec, type SortDef } from './engine';

const pick = <T,>(xs: T[]) => xs[rand(xs.length)];

/** walks the list checking neighbours; true if sorted */
function check(r: Rec, msg: string): boolean {
  const idx = r.aliveIdx();
  for (let k = 0; k < idx.length - 1; k++) {
    if (r.cmp(idx[k], idx[k + 1], msg)) return false;
  }
  return true;
}

const BOGO_LINES = [
  '🎲 Shuffle! Surely THIS time…',
  '🃏 Nope. Shuffling like a casino dealer.',
  '🌌 The universe says: not yet.',
  '🍀 Maybe luck IS a sorting strategy?',
  '🤞 Fingers crossed. Toes crossed. Shuffle!',
  '😤 Fine. Shuffle again.',
  '🎰 Spinning the cosmic slot machine…',
  '🧠 Big brain move: random!',
];

export const bogo: SortDef = {
  id: 'bogo',
  name: 'Bogo Sort',
  emoji: '🎲',
  silly: true,
  tagline: 'Shuffle until it works. Pure luck.',
  how: 'Check if the list is sorted. If not, throw everything in the air and try again. That’s it. That’s the algorithm.',
  fact: 'With just 10 items you’d expect around 3.6 million shuffles. With 20 items, the sun burns out first.',
  speed: 1,
  chaos: 5,
  size: 5,
  intro: '🎲 Bogo Sort: shuffle randomly until sorted. Good luck!',
  run(r) {
    for (let attempt = 1; attempt <= 250; attempt++) {
      if (check(r, `🔎 Attempt #${attempt}: is it sorted yet?`)) {
        r.outro = `🤯 SORTED by pure luck after ${attempt} ${attempt === 1 ? 'try' : 'tries'}!`;
        return;
      }
      r.setOrder(shuffle([...r.a]), pick(BOGO_LINES), r.everyone('wow'));
    }
  },
};

export const roulette: SortDef = {
  id: 'roulette',
  name: 'Roulette Sort',
  emoji: '🎡',
  silly: true,
  tagline: 'Spin the wheel, bet on a swap',
  how: 'Spin the wheel to pick two random bars. If the left one is bigger, JACKPOT: swap them. Otherwise the house wins. Repeat until sorted.',
  fact: 'It always finishes eventually, because every jackpot fixes at least one out-of-order pair. The house always wins… just not forever.',
  speed: 2,
  chaos: 4,
  size: 12,
  intro: '🎡 Place your bets! The wheel picks two bars at random…',
  run(r) {
    for (let spin = 1; spin <= 3000; spin++) {
      if (r.sorted()) {
        r.outro = `🎰 Cashed out after ${spin - 1} spins. Everything’s in order!`;
        return;
      }
      let i = rand(r.n);
      let j = rand(r.n - 1);
      if (j >= i) j++;
      if (i > j) [i, j] = [j, i];
      r.snap({ [i]: 'focus', [j]: 'focus' }, `🎡 Spin #${spin}… the ball lands on ${r.v(i)} and ${r.v(j)}!`, i);
      const win = r.v(i) > r.v(j);
      r.cmp(i, j, win ? '🤑 Wrong order… that’s a WIN!' : '🏠 Already in order. The house wins.');
      if (win) r.swap(i, j, `💰 JACKPOT! ${r.v(j)} ↔ ${r.v(i)}`);
    }
  },
};

export const thanos: SortDef = {
  id: 'thanos',
  name: 'Thanos Sort',
  emoji: '🫰',
  silly: true,
  tagline: 'Not sorted? Snap away half.',
  how: 'If the list isn’t sorted, snap your fingers and half of it turns to dust at random. Repeat until what’s left is sorted.',
  fact: 'It’s guaranteed to finish: worst case, one lonely survivor is technically always sorted.',
  speed: 5,
  chaos: 5,
  size: 24,
  intro: '🧤 Is the universe in balance? Let’s check…',
  run(r) {
    for (;;) {
      if (check(r, '🧤 Checking the balance of the universe…')) {
        r.outro = '😌 Perfectly balanced, as all things should be.';
        return;
      }
      const alive = r.aliveIdx();
      const victims = shuffle([...alive]).slice(0, Math.floor(alive.length / 2));
      const marks: Record<number, Mark> = {};
      for (const i of victims) marks[i] = 'focus';
      r.say('🫰 Unbalanced. *SNAP*', marks);
      for (const i of victims) r.kill(i);
      r.say(`💨 ${victims.length} bars turned to dust.`);
    }
  },
};

export const bouncer: SortDef = {
  id: 'bouncer',
  name: 'Bouncer Sort',
  emoji: '🕴️',
  silly: true,
  tagline: 'Too short? You’re not getting in.',
  how: 'A bouncer checks everyone in line. Anyone shorter than the last person let in gets kicked out. Whoever is left is in order!',
  fact: 'A famous internet joke (sometimes called “Stalin Sort”). It’s O(n), the fastest sort on this site, if you don’t count the people you lost.',
  speed: 5,
  chaos: 4,
  size: 24,
  intro: '🕴️ The bouncer is checking heights at the door…',
  run(r) {
    let keep = 0;
    for (let i = 1; i < r.n; i++) {
      if (r.cmp(keep, i, `🕴️ ${r.v(i)}, you need to be at least ${r.v(keep)}…`, { [keep]: 'pivot' })) {
        r.kill(i);
        r.say(`🚪 ${r.v(i)} is too short. GET OUT!`);
      } else {
        keep = i;
      }
    }
    r.outro = `😎 Everyone left is in order. (We lost ${r.n - r.aliveIdx().length} friends.)`;
  },
};

export const sleep: SortDef = {
  id: 'sleep',
  name: 'Sleep Sort',
  emoji: '😴',
  silly: true,
  tagline: 'Everyone naps. Small ones wake first.',
  how: 'Every number goes to sleep for that many seconds. The small ones wake up first and get in line, so the line ends up sorted. No comparisons needed!',
  fact: 'It was posted anonymously on an internet forum in 2011, and it actually works with real timers. Just don’t sort the number 1,000,000.',
  speed: 2,
  chaos: 2,
  size: 20,
  intro: '😴 Everyone goes to sleep. The smaller you are, the sooner you wake up!',
  run(r) {
    const zzz = (from: number) => {
      const m: Record<number, Mark> = {};
      for (let k = from; k < r.n; k++) m[k] = 'focus';
      return m;
    };
    r.say('💤 Zzzzz…', zzz(0));
    const wake = [...new Set(r.a.map((id) => r.vals[id]))].sort((x, y) => x - y);
    let placed = 0;
    for (const t of wake) {
      for (let i = placed; i < r.n; i++) {
        if (r.v(i) !== t) continue;
        r.move(i, placed, `⏰ ${t} seconds: ${t} wakes up and gets in line! ☀️`, zzz(placed + 1));
        r.done(placed);
        placed++;
      }
    }
    r.outro = '☀️ Good morning! Everybody woke up in order.';
  },
};

export const miracle: SortDef = {
  id: 'miracle',
  name: 'Miracle Sort',
  emoji: '🙏',
  silly: true,
  tagline: 'Do nothing. Wait for a miracle.',
  how: 'Check if the list is sorted. If not, wait and hope that a cosmic ray flips the right bits in memory. Check again. Have faith.',
  fact: 'Cosmic rays really do flip bits in computer memory sometimes. In 2003 one may have added 4,096 extra votes in a Belgian election!',
  speed: 1,
  chaos: 3,
  size: 10,
  intro: '🙏 Miracle Sort: we don’t sort. We believe.',
  run(r) {
    const prayers = [
      '🙏 Not sorted. Praying for a miracle…',
      '🕯️ Lighting a candle. Waiting…',
      '🔭 Staring at the sky for cosmic rays…',
      '🧘 Being patient. Very patient.',
      '📿 Any minute now…',
      '😐 …still waiting.',
    ];
    for (let round = 0; round < prayers.length; round++) {
      if (check(r, '🔍 Checking for miracles…')) {
        r.outro = '😇 It was sorted all along. Faith rewarded.';
        return;
      }
      for (let k = 0; k < 3; k++) r.say(prayers[round], r.everyone('focus'));
      if (Math.random() < 0.6) {
        const i = rand(r.n);
        let j = rand(r.n - 1);
        if (j >= i) j++;
        r.swap(i, j, '☄️ A cosmic ray hit the RAM! Something moved!');
      }
    }
    const sorted = [...r.a].sort((x, y) => r.vals[x] - r.vals[y]);
    r.setOrder(sorted, '✨✨ IT’S A MIRACLE! ✨✨', r.everyone('wow'));
    r.outro = '😇 A miracle happened. Science can’t explain it.';
  },
};

export const pancake: SortDef = {
  id: 'pancake',
  name: 'Pancake Sort',
  emoji: '🥞',
  silly: true,
  tagline: 'The only move allowed: flip!',
  how: 'Pretend the bars are a stack of pancakes and the left end is the top. Find the biggest, flip it to the top, then flip the whole stack so it lands at the bottom.',
  fact: 'Bill Gates’s only published research paper (1979) was about pancake sorting.',
  speed: 3,
  chaos: 3,
  size: 14,
  intro: '🥞 Grab the spatula! We can only flip the top of the stack.',
  run(r) {
    const flip = (k: number) => {
      const marks: Record<number, Mark> = {};
      for (let i = 0; i <= k; i++) marks[i] = 'swap';
      const ids = [...r.a];
      const top = ids.splice(0, k + 1).reverse();
      r.setOrder([...top, ...ids], `🥞 FLIP the top ${k + 1}!`, marks);
    };
    for (let size = r.n; size > 1; size--) {
      let m = 0;
      for (let j = 1; j < size; j++) {
        if (r.cmp(j, m, '🔍 Looking for the biggest pancake…')) m = j;
      }
      if (m !== size - 1) {
        if (m > 0) flip(m);
        flip(size - 1);
      }
      r.done(size - 1);
    }
    r.outro = '🥞 A perfect stack. Syrup time!';
  },
};

export const stooge: SortDef = {
  id: 'stooge',
  name: 'Stooge Sort',
  emoji: '🤡',
  silly: true,
  tagline: 'Sort 2/3. Then 2/3. Then 2/3 again.',
  how: 'Fix the first and last items. Then sort the first two thirds, the last two thirds, and the first two thirds again… just to be sure.',
  fact: 'Named after the Three Stooges. It’s slower than bubble sort and very proud of it.',
  speed: 1,
  chaos: 3,
  size: 10,
  intro: '🤡 Sorting the first two thirds… then the last two thirds… then…',
  run(r) {
    const st = (i: number, j: number) => {
      if (r.cmp(i, j)) r.swap(i, j);
      if (j - i + 1 > 2) {
        const t = Math.floor((j - i + 1) / 3);
        st(i, j - t);
        st(i + t, j);
        st(i, j - t);
      }
    };
    st(0, r.n - 1);
    r.outro = '🤡 Sorted! (We checked it three times.)';
  },
};

export const gnome: SortDef = {
  id: 'gnome',
  name: 'Gnome Sort',
  emoji: '🧙',
  silly: true,
  tagline: 'One tiny gnome, lots of walking',
  how: 'A garden gnome looks at two flower pots. In order? Step forward. Wrong order? Swap them and step back. Keep going until the end of the row.',
  fact: 'Its original name was literally “Stupid Sort”. Somebody kindly renamed it.',
  speed: 2,
  chaos: 2,
  size: 16,
  intro: '🧙 A little gnome starts sorting flower pots…',
  run(r) {
    let i = 0;
    while (i < r.n) {
      if (i === 0 || !r.cmp(i - 1, i, `🧙 The gnome inspects ${r.v(i - 1)} and ${r.v(i)}…`)) {
        i++;
      } else {
        r.swap(i - 1, i, '🧙 Wrong order! Swap and step back.');
        i--;
      }
    }
    r.outro = '🧙 The gnome is tired but happy.';
  },
};
