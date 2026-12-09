import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {DemoDefaults} from '@site/src/components/DemoStage';
import ReactiveScreen from '@site/src/components/ReactiveScreen';
import MetaCore from '@site/src/components/MetaCore';
import ReplayVerify from '@site/src/components/ReplayVerify';
import FeatureSlice from '@site/src/components/FeatureSlice';
import ClanRewardDemo from '@site/src/components/ClanRewardDemo';
import AuctionSafetyDemo from '@site/src/components/AuctionSafetyDemo';
import PassRefundDemo from '@site/src/components/PassRefundDemo';
import CompanionDemo from '@site/src/components/CompanionDemo';
import mk from './marketing.module.css';
import styles from './demos.module.css';

const DEMOS = [
  {
    id: 'replay',
    tag: '01 / Client and server',
    title: 'Play offline. The server still checks.',
    description: 'Compare a valid journal with a tampered one. This demo shows what the server checks, why it rejects an invalid journal, and why a queued clan action then does not run.',
    links: [{url: '/how-it-works#replay', text: 'See how replay works →'}],
    visual: <ReplayVerify />,
  },
  {
    id: 'reactive-ui',
    tag: '02 / Reactive UI',
    title: 'Two offers. One stock count.',
    description: 'The Supply Chest has two buttons: a promo that can switch from ad to key, and a separate price in gems. The shard offers below also share stock across currencies.',
    links: [{url: '/docs/advanced/reactive-queries', text: 'Explore reactive queries →'}],
    visual: <ReactiveScreen />,
  },
  {
    id: 'gameplay-state',
    tag: '03 / Gameplay state',
    title: 'A collision in one frame changes lasting progress.',
    description: 'Watch the fighter collide with an orb. A HitEvent appears in the ephemeral frame, then a command updates persistent XP after the frame commits.',
    links: [{url: '/docs/advanced/ephemeral-tables', text: 'Explore frame state →'}],
    visual: <MetaCore />,
  },
  {
    id: 'feature-slice',
    tag: '04 / Feature composition',
    title: 'Define a feature in one place.',
    description: 'A battle pass illustrates how a schema module groups tables, commands and queries for a feature. The LiveOps controls shown here are a prototype, not part of the current client, sync and server focus.',
    links: [{url: '/architecture', text: 'Explore feature modules →'}],
    visual: <FeatureSlice />,
  },
];

const CATALOG = [
  ['gameplay-example', 'Offline clan bonus', 'Checked SchemaDSL'],
  ['reactive-ui', 'Shop & payment priorities', 'Checked SchemaDSL'],
  ['auction-safety', 'Auction payout', 'Compiler diagnostic'],
  ['pass-refunds', 'Season Pass refunds', 'RFC design'],
  ['companions', 'Companion upgrades', 'Ashen source + illustration'],
  ['replay', 'Journal replay', 'Browser illustration'],
  ['gameplay-state', 'Collision & progression', 'Browser illustration'],
  ['feature-slice', 'Battle Pass wiring', 'Ashen source + illustration'],
] as const;

const DEMO_DEFAULTS = {hoodLines: 7};

export default function Demos(): ReactNode {
  const anchors = useBrokenLinks();
  for (const id of ['four-things', ...CATALOG.map(([id]) => id)]) anchors.collectAnchor(id);
  return (
    <Layout
      title="Interactive demos"
      description="Explore how Conjure handles offline replay, reactive UI, gameplay state, economy safety and feature composition.">
      <header className={mk.pageHead}>
        <div className="container">
          <span className="cdb-kicker">Technical demos</span>
          <h1 className={mk.pageTitle}>See how game rules behave.</h1>
          <p className={mk.pageLead}>Pick a gameplay problem. Each demo runs as a browser illustration; its label tells you whether the code was checked, comes from Ashen, or is a proposed design. Ashen Paths is our reference game. Today it runs offline on the client data layer; the server scenes on this page are illustrations.</p>
          <nav className={styles.catalog} aria-label="All demo scenarios">
            {CATALOG.map(([id, title, evidence]) => (
              <Link className={styles.catalogItem} key={id} to={`#${id}`}>
                <strong>{title}</strong><small>{evidence}</small><span aria-hidden="true">↓</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <ClanRewardDemo />
        <AuctionSafetyDemo />
        <PassRefundDemo />
        <CompanionDemo />
        <section id="four-things" className="cdb-section">
          <div className="container">
            <div className={styles.demoLead}>
              <span className="cdb-kicker">From the device to the backend</span>
              <h2 className="cdb-h2">How the client and server handle gameplay.</h2>
            </div>
            <DemoDefaults.Provider value={DEMO_DEFAULTS}>
              <div className={styles.exampleList}>
                {DEMOS.map(demo => (
                  <article key={demo.id} id={demo.id} className={`cdb-card ${styles.example}`}>
                    <div className={styles.exampleHeader}>
                      <div>
                        <span className={styles.exampleNumber}>{demo.tag}</span>
                        <h3>{demo.title}</h3>
                      </div>
                      <p>{demo.description}</p>
                      <nav aria-label={demo.title}>
                        {demo.links.map(link => <Link key={link.url} to={link.url}>{link.text}</Link>)}
                      </nav>
                    </div>
                    {demo.visual}
                  </article>
                ))}
              </div>
            </DemoDefaults.Provider>
          </div>
        </section>
      </main>
    </Layout>
  );
}
