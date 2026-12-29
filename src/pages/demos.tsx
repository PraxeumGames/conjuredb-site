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
import PreShipVerifierDemo from '@site/src/components/PreShipVerifierDemo';
import mk from './marketing.module.css';
import styles from './demos.module.css';

const CORE_CATALOG = [
  {id: 'gameplay-example', num: '01', title: 'Offline clan bonus', evidence: 'Checked rules'},
  {id: 'auction-safety', num: '02', title: 'Auction payout safety', evidence: 'Pre-ship safety check'},
  {id: 'reactive-ui', num: '03', title: 'Multi-currency shop', evidence: 'Checked rules'},
  {id: 'companions', num: '04', title: 'Companion upgrades', evidence: 'Ashen Paths'},
  {id: 'replay', num: '05', title: 'Offline journal & cheat check', evidence: 'Client ↔ server flow'},
  {id: 'pre-ship-verifier', num: '06', title: 'Pre-ship economy & patch verifier', evidence: 'Ashen 503-command run'},
] as const;

const EXTENDED_CATALOG = [
  {id: 'pass-refunds', num: '07', title: 'Season Pass refunds', evidence: 'Commerce RFC'},
  {id: 'gameplay-state', num: '08', title: 'Frame collision to XP', evidence: 'Client engine'},
  {id: 'feature-slice', num: '09', title: 'Battle Pass module', evidence: 'Feature structure'},
] as const;

const EXTENDED_STAGE_DEMOS = [
  {
    id: 'gameplay-state',
    kicker: '08 · Client engine · Frame state',
    title: 'A collision in one frame updates lasting progression.',
    description:
      'Watch the fighter collide with an orb. A transient HitEvent appears for one frame, then a rule updates persistent XP after the frame commits.',
    links: [
      {url: '/docs/advanced/ephemeral-tables', text: 'Explore frame state →'},
      {url: '/data-layer', text: 'Client runtime benchmarks →'},
    ],
    surface: true,
    visual: <MetaCore />,
  },
  {
    id: 'feature-slice',
    kicker: '09 · Feature modularity · Battle Pass',
    title: 'Keep a feature’s data, rules, and UI together.',
    description:
      'A battle pass illustrates how one module owns its tables, commands, and UI views so features don’t sprawl across global managers and can be carried into your next game.',
    links: [{url: '/architecture', text: 'Explore feature modules →'}],
    surface: false,
    visual: <FeatureSlice />,
  },
];

const DEMO_DEFAULTS = {hoodLines: 7};

export default function Demos(): ReactNode {
  const anchors = useBrokenLinks();
  for (const id of [
    'core-scenarios',
    'four-things',
    ...CORE_CATALOG.map(c => c.id),
    ...EXTENDED_CATALOG.map(c => c.id),
  ]) {
    anchors.collectAnchor(id);
  }

  return (
    <Layout
      title="Interactive demos"
      description="Try real metagame problems in the browser: offline clan bonuses, auction payout safety, multi-currency shops, companion upgrades, and tampered save rejection.">
      <header className={`${mk.pageHead} ${styles.demoHead}`}>
        <div className="container">
          <div className={styles.headGrid}>
            <div>
              <span className="cdb-kicker">Interactive scenarios · Browser simulations</span>
              <h1 className={mk.pageTitle}>Try real metagame problems.</h1>
            </div>
            <p className={mk.pageLead}>
              Click through dropped connections, cross-owner transfers, shared shop stock, and
              tampered saves. Every scenario runs in the browser and shows whether its rules come
              from Ashen Paths, checked tests, or an upcoming commerce design.
            </p>
          </div>

          <div className={styles.catalogShelves}>
            <div className={styles.shelfBlock}>
              <div className={styles.shelfBar}>
                <span>01 // CORE METAGAME SCENARIOS</span>
                <span>6 INTERACTIVE DEMOS</span>
              </div>
              <nav className={styles.catalogCore} aria-label="Core metagame demos">
                {CORE_CATALOG.map(item => (
                  <Link className={styles.catalogItem} key={item.id} to={`#${item.id}`}>
                    <span className={styles.itemNum}>{item.num}</span>
                    <strong>{item.title}</strong>
                    <small>{item.evidence}</small>
                    <span className={styles.itemArrow} aria-hidden="true">↓</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className={styles.shelfBlock}>
              <div className={styles.shelfBar}>
                <span>02 // EXTENDED DESIGN &amp; ENGINE EXPLORATIONS</span>
                <span>COMMERCE RFC · FRAME STATE · MODULES</span>
              </div>
              <nav className={styles.catalogExtended} aria-label="Extended design and engine demos">
                {EXTENDED_CATALOG.map(item => (
                  <Link className={styles.catalogItem} key={item.id} to={`#${item.id}`}>
                    <span className={styles.itemNum}>{item.num}</span>
                    <strong>{item.title}</strong>
                    <small>{item.evidence}</small>
                    <span className={styles.itemArrow} aria-hidden="true">↓</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main>
        <DemoDefaults.Provider value={DEMO_DEFAULTS}>
          {/* SHELF 01: CORE METAGAME SCENARIOS */}
          <div id="core-scenarios" className={styles.shelfBanner}>
            <div className="container">
              <div className={styles.shelfBannerInner}>
                <div>
                  <span className={styles.shelfCode}>SEC 01 // CORE METAGAME SCENARIOS</span>
                  <h2>Six everyday studio problems, live in the browser</h2>
                </div>
                <p>
                  Offline progression, safe player-to-player payouts, shared shop stock, reactive
                  wallets, server replay, and pre-ship economy &amp; balance verification.
                </p>
              </div>
            </div>
          </div>

          <ClanRewardDemo />
          <AuctionSafetyDemo />

          {/* Promoted flagship: Multi-currency shop & payment priorities */}
          <section id="reactive-ui" className={`cdb-section cdb-surface ${styles.promotedSection}`}>
            <div className="container">
              <div className={styles.promotedHead}>
                <div>
                  <span className="cdb-kicker">03 · Multi-currency shop · Checked rules</span>
                  <h2>Two offers. One shared shelf.</h2>
                </div>
                <div>
                  <p>
                    The Supply Chest has two buttons: a promo that falls back from rewarded ad to a
                    key, and a separate gem price. The shard offers below share one stock count
                    across currencies.
                  </p>
                  <Link className={styles.promotedLink} to="/docs/advanced/reactive-queries">
                    Explore reactive views →
                  </Link>
                </div>
              </div>
              <div className={styles.promotedStage}>
                <ReactiveScreen />
              </div>
            </div>
          </section>

          <CompanionDemo />

          {/* Promoted core: Offline journal & cheat rejection */}
          <section id="replay" className={`cdb-section cdb-surface ${styles.promotedSection}`}>
            <div className="container">
              <div className={styles.promotedHead}>
                <div>
                  <span className="cdb-kicker">05 · Offline &amp; anti-cheat · Client ↔ server</span>
                  <h2>Play offline. The server still checks.</h2>
                </div>
                <div>
                  <p>
                    Compare a valid offline journal with a tampered one. See how the server replays
                    local actions, applies queued clan actions only after verification, and rolls
                    back forged gold edits.
                  </p>
                  <Link className={styles.promotedLink} to="/how-it-works#replay">
                    See how deterministic replay works →
                  </Link>
                </div>
              </div>
              <div className={styles.promotedStage}>
                <ReplayVerify />
              </div>
            </div>
          </section>

          <PreShipVerifierDemo />

          {/* SHELF 02: EXTENDED DESIGN & ENGINE EXPLORATIONS */}
          <div id="four-things" className={styles.shelfBannerAlt}>
            <div className="container">
              <div className={styles.shelfBannerInner}>
                <div>
                  <span className={styles.shelfCode}>SEC 02 // EXTENDED DESIGN &amp; ENGINE</span>
                  <h2>Commerce refund RFC, frame-rate state, and modular slices</h2>
                </div>
                <p>
                  These three walkthroughs go beyond the core client/server loop — covering
                  store-refund design reviews, single-frame gameplay events, and feature packaging.
                </p>
              </div>
            </div>
          </div>

          <PassRefundDemo />

          {EXTENDED_STAGE_DEMOS.map(demo => (
            <section
              key={demo.id}
              id={demo.id}
              className={`cdb-section ${demo.surface ? 'cdb-surface' : ''} ${styles.promotedSection}`}>
              <div className="container">
                <div className={styles.promotedHead}>
                  <div>
                    <span className="cdb-kicker">{demo.kicker}</span>
                    <h2>{demo.title}</h2>
                  </div>
                  <div>
                    <p>{demo.description}</p>
                    <nav className={styles.promotedNav} aria-label={demo.title}>
                      {demo.links.map(link => (
                        <Link key={link.url} className={styles.promotedLink} to={link.url}>
                          {link.text}
                        </Link>
                      ))}
                    </nav>
                  </div>
                </div>
                <div className={styles.promotedStage}>{demo.visual}</div>
              </div>
            </section>
          ))}

          {/* Bottom conversion strip */}
          <section className={`cdb-section cdb-surface ${styles.ctaBand}`}>
            <div className="container">
              <div className={styles.ctaBox}>
                <div>
                  <span className="cdb-kicker">Next step</span>
                  <h2>See the AOT engine running end-to-end on Unity + .NET</h2>
                  <p>
                    We’re recording a full walkthrough of a Unity client connected to a self-hosted
                    Orleans server from one rule set. Leave your email to get the link when it
                    drops.
                  </p>
                </div>
                <div className={styles.ctaActions}>
                  <Link className="button button--primary button--lg" to="/#tech-demo">
                    Get the tech demo
                  </Link>
                  <Link className="button button--secondary button--lg" to="/platform">
                    Platform overview →
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </DemoDefaults.Provider>
      </main>
    </Layout>
  );
}
