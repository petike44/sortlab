'use client';

import dynamic from 'next/dynamic';

// The app is full of randomness (shuffles, bogo, roulette…), so render it on the client only.
const App = dynamic(() => import('@/components/App'), {
  ssr: false,
  loading: () => <div className="loading">Loading…</div>,
});

export default function Home() {
  return <App />;
}
