import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import GameTour from '@site/src/components/GameTour';
import mk from './marketing.module.css';

export default function TourPage(): ReactNode {
  return (
    <Layout
      title="8-Step RPG Walkthrough"
      description="A guided 8-step walkthrough showing a complete 3-feature live-service RPG metagame in ~115 lines of Conjure schema — currencies, aliases, gear upgrades, clans, timed shops, and pre-ship proofs.">
      <header className={mk.pageHead}>
        <div className="container">
          <span className="cdb-kicker">Interactive guided tour · ~115 lines of schema</span>
          <h1 className={mk.pageTitle}>A complete 3-feature RPG, step by step.</h1>
          <p className={mk.pageLead}>
            No setup and nothing to type. Click through eight bite-sized steps to watch a typical
            live-service metagame — LiveOps currencies &amp; idle chests, gear upgrades &amp; UI
            preview, and clans &amp; timed shops — come together in one schema, alongside what the
            compiler proves at each step.
          </p>
        </div>
      </header>

      <main className="cdb-section">
        <div className="container">
          <GameTour />
        </div>
      </main>
    </Layout>
  );
}
