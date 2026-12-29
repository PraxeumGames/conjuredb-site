import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import GameTour from '@site/src/components/GameTour';

export default function TourPage(): ReactNode {
  return (
    <Layout
      title="Interactive RPG Tour"
      description="Scroll through a single 52-line Conjure RPG schema: LiveOps currencies, pre-ship exploit verification, zero-drift UI availability, clan escrow, and safe balance patches.">
      <main style={{padding: '1.75rem 0 4rem'}}>
        <div className="container">
          <GameTour />
        </div>
      </main>
    </Layout>
  );
}
