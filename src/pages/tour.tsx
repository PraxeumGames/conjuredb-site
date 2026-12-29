import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import GameTour from '@site/src/components/GameTour';

export default function TourPage(): ReactNode {
  return (
    <Layout
      title="60-Second RPG Tour"
      description="Press start to watch a 3-feature live-service RPG compile from ~95 lines of Conjure schema — currencies, aliases, exploit checks, UI preview, clan escrow, and timed shops.">
      <main style={{padding: '1.75rem 0 3.5rem'}}>
        <div className="container">
          <GameTour />
        </div>
      </main>
    </Layout>
  );
}
