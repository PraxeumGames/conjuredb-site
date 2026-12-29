import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import GameTour from '@site/src/components/GameTour';

export default function TourPage(): ReactNode {
  return (
    <Layout
      title="8-Step RPG Tour"
      description="Watch a 3-feature live-service RPG come together in ~95 lines of Conjure schema — currencies, aliases, gear upgrades, clans, timed shops, and pre-ship checks.">
      <main style={{padding: '2rem 0 4rem'}}>
        <div className="container">
          <div style={{marginBottom: '1.25rem'}}>
            <span className="cdb-kicker">Interactive tour · 3-feature RPG in ~95 lines</span>
            <h1 style={{margin: '0.3rem 0 0', fontSize: 'clamp(1.65rem, 2.8vw, 2.25rem)'}}>
              See how Conjure works, one piece at a time.
            </h1>
          </div>
          <GameTour />
        </div>
      </main>
    </Layout>
  );
}
