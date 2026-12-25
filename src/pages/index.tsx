import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {FOUNDER_LINKEDIN} from '@site/src/components/LinkedInContact';
import CompilerWorkbench from '@site/src/components/CompilerWorkbench';
import TangleToSchema from '@site/src/components/TangleToSchema';
import styles from './index.module.css';

function SectionHeader({
  code,
  tag,
  title,
  titleId,
  lead,
  action,
}: {
  code: string;
  tag: string;
  title: string;
  titleId?: string;
  lead?: ReactNode;
  action?: ReactNode;
}): ReactNode {
  return (
    <div className={styles.secHead}>
      <div className={styles.secHeadMain}>
        <span className={styles.secCode}>
          <span className={styles.secNum}>{code}</span>
          <span className={styles.secSep} aria-hidden="true">//</span>
          <span>{tag}</span>
        </span>
        <h2 className={styles.secTitle} id={titleId}>{title}</h2>
      </div>
      {(lead || action) && (
        <div className={styles.secHeadSide}>
          {lead && <p className={styles.secLead}>{lead}</p>}
          {action && <div className={styles.secAction}>{action}</div>}
        </div>
      )}
    </div>
  );
}

function Hero(): ReactNode {
  return (
    <header className={styles.heroBand}>
      <div className={styles.rail}>
        <div className={styles.heroGrid}>
          {/* Left column: Authoritative Compiler Positioning */}
          <div className={styles.heroSpec}>
            <div className={styles.specStrip}>
              <span className={styles.specBrand}>CONJURE</span>
              <span className={styles.specSlash} aria-hidden="true">//</span>
              <span className={styles.specTopic}>GAME ECONOMY COMPILER</span>
              <span className={styles.specDot} aria-hidden="true">·</span>
              <span className={styles.specClient}>UNITY .NET</span>
              <span className={styles.specPlus} aria-hidden="true">+</span>
              <span className={styles.specServer}>SELF-HOSTED ORLEANS</span>
            </div>

            <div className={styles.heroCopy}>
              <h1 className={styles.heroTitle}>
                A compiler for game economies.
                <span>One schema. Client, server, and safety.</span>
              </h1>
              <p className={styles.heroLead}>
                Shops, passes, upgrades, clans, auctions. Declare your state, commands, and views
                once in a <code>.conjure</code> schema. The compiler emits plain AOT C# for Unity
                and a self-hosted Orleans backend — with offline replay, reactive UI, and
                compile-time checks that reject rules capable of losing or duplicating currency.
              </p>
              <div className={styles.heroCtas}>
                <Link className="button button--primary button--lg" to="#tech-demo">
                  Get the tech demo
                </Link>
                <Link className="button button--secondary button--lg" to="#compiler-workbench">
                  Inspect schema &amp; output ↓
                </Link>
              </div>
            </div>

            <div className={styles.statusBar}>
              <span className={styles.statusDot} aria-hidden="true" />
              <span>IN DEVELOPMENT · DOGFOODED ON ASHEN PATHS (179 TABLES) · TECH DEMO IN PREPARATION</span>
            </div>
          </div>

          {/* Right column: Framed Runtime Viewport + Docked DonateToClan SchemaDSL */}
          <div className={styles.heroViewportCol}>
            <div className={styles.viewportHud}>
              <span>VIEWPORT // ASHEN_PATHS · CINDERWOOD_REACH</span>
              <span className={styles.hudMode}>CLIENT: LOCAL JOURNAL · SERVER: ORLEANS</span>
            </div>

            <div className={styles.viewportMedia}>
              <img
                className={styles.viewportImg}
                src={useBaseUrl('/img/cinderwood-reach.webp')}
                alt="Ashen Paths — Cinderwood Reach"
                fetchPriority="high"
              />
              <span className={`${styles.reticle} ${styles.retTL}`} aria-hidden="true" />
              <span className={`${styles.reticle} ${styles.retTR}`} aria-hidden="true" />
              <span className={`${styles.reticle} ${styles.retBL}`} aria-hidden="true" />
              <span className={`${styles.reticle} ${styles.retBR}`} aria-hidden="true" />
              <span className={styles.viewportTag}>REF_GAME // ASHEN PATHS</span>
            </div>

            <div className={styles.codeDock} aria-label="SchemaDSL example: DonateToClan">
              <div className={styles.codeDockHead}>
                <span className={styles.codeFile}>schema.conjure</span>
                <span className={styles.codeMeta}>SCHEMADSL · CROSS-OWNER TRANSFER</span>
              </div>
              <pre className={styles.codeBody}>
                <code>
                  <span className={styles.tkKw}>command</span>{' '}
                  <span className={styles.tkFn}>DonateToClan</span>(amount:{' '}
                  <span className={styles.tkTy}>long</span>) -&gt;{' '}
                  <span className={styles.tkTy}>long</span> {'{\n'}
                  {'  '}
                  <span className={styles.tkKw}>require</span>{' '}
                  <span className={styles.tkVar}>@amount</span> &gt;{' '}
                  <span className={styles.tkNum}>0</span>{' '}
                  <span className={styles.tkKw}>else</span> InvalidAmount{'\n'}
                  {'  '}
                  <span className={styles.tkKw}>require</span> me.Gold &gt;={' '}
                  <span className={styles.tkVar}>@amount</span>{' '}
                  <span className={styles.tkKw}>else</span> NotEnoughGold{'\n'}
                  {'  '}
                  <span className={styles.tkKw}>require</span> me.ClanId != null{' '}
                  <span className={styles.tkKw}>else</span> NotInClan{'\n'}
                  {'  '}
                  <span className={styles.tkKw}>require</span>{' '}
                  <span className={styles.tkTy}>ClanMembership</span> m (m.Clan == me.ClanId{'\n'}
                  {'    '}&amp;&amp; m.Player == me.Id){' '}
                  <span className={styles.tkKw}>else</span> NotInClan{'\n'}
                  {'  '}
                  <span className={styles.tkKw}>require</span>{' '}
                  <span className={styles.tkTy}>Clan</span> c (c.Id == me.ClanId){' '}
                  <span className={styles.tkKw}>else</span> NoClan{'\n'}
                  {'  '}
                  <span className={styles.tkKw}>update</span> me {'{'} Gold -={' '}
                  <span className={styles.tkVar}>@amount</span> {'}\n'}
                  {'  '}
                  <span className={styles.tkKw}>update</span> c {'{'} Treasury +={' '}
                  <span className={styles.tkVar}>@amount</span> {'}\n'}
                  {'  '}
                  <span className={styles.tkKw}>return</span> me.Gold{'\n'}
                  {'}'}
                </code>
              </pre>
              <div className={styles.emitRail}>
                <span className={styles.emitSource}>schema.conjure</span>
                <span className={styles.emitArrow} aria-hidden="true">→</span>
                <span className={styles.emitCheck}>DP1203 check</span>
                <span className={styles.emitArrow} aria-hidden="true">→</span>
                <span className={styles.emitClient}>Client.g.cs</span>
                <span className={styles.emitPlus} aria-hidden="true">+</span>
                <span className={styles.emitServer}>ServerGrain.g.cs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function WorkbenchSection(): ReactNode {
  useBrokenLinks().collectAnchor('compiler-workbench');
  return (
    <section className={styles.band} id="compiler-workbench" aria-labelledby="workbench-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 01"
            tag="COMPILER WORKBENCH"
            title="Read the schema. Read the output."
            titleId="workbench-title"
            lead="Real SchemaDSL rules, real compiler diagnostics, plain AOT C#, and live Unity bindings — taken verbatim from the Conjure test corpus and Ashen Paths."
            action={<Link className={styles.inlineLink} to="/demos">Try all interactive demos →</Link>}
          />
          <CompilerWorkbench />
        </div>
      </div>
    </section>
  );
}

const PILLARS = [
  {
    id: '01',
    area: 'ECONOMY SAFETY',
    spec: 'DP1203 · HOLD → DECIDE → OBLIGATE',
    title: 'A borrow checker for cross-partition transfers',
    body: 'Multi-owner mutations (clans, auctions, trades) compile into a 3-stage escrow protocol over Orleans grains and a Postgres commit log. Retries keep operation identity (Duplicate, applied once); unsafe post-decision writes refuse to compile.',
    links: [
      {label: 'Borrow-checker breakdown', to: '/articles/borrow-checker-game-economies'},
      {label: 'Recovery test', to: '/platform#running-demo'},
    ],
  },
  {
    id: '02',
    area: 'OFFLINE & ANTI-CHEAT',
    spec: 'LOCAL JOURNAL · REPLAY',
    title: 'Instant offline play, zero-trust verification',
    body: 'Player-owned rules run locally on the compiled ConjureDB client engine with zero network latency. On reconnect, the server replays the journal using the same compiled C# and rejects any forged or altered action.',
    links: [
      {label: 'See tamper rejection', to: '/demos#replay'},
      {label: 'What the server verifies', to: '/platform#sync'},
    ],
  },
  {
    id: '03',
    area: 'REACTIVE UI',
    spec: 'Z-SET IVM · COMPILE-TIME',
    title: 'Maintained views instead of event-bus spaghetti',
    body: 'UI screens bind directly to reactive queries. When a currency or shared stock changes, only affected rows update — no manual OnChanged wiring, no full-table frame rescans.',
    links: [
      {label: 'Try companion IVM', to: '/demos#companions'},
      {label: 'How IVM works', to: '/how-it-works#ivm'},
    ],
  },
  {
    id: '04',
    area: 'ARCHITECTURE & OWNERSHIP',
    spec: 'AOT / IL2CPP · ORLEANS',
    title: 'Plain C#, self-hosted, zero CCU tax',
    body: 'ConjureDB runs the local data layer (fast enough for dense queries and frame state); Orleans runs authoritative shared state on infrastructure you control. Rendering, combat simulation, auth, and payments stay in your ordinary C#.',
    links: [
      {label: 'Data layer & benchmarks', to: '/data-layer'},
      {label: 'Feature modules', to: '/architecture'},
    ],
  },
] as const;

const DATASHEET: {id: string; title: string; text: string; to?: string}[] = [
  {
    id: 'A.01',
    title: 'Save migrations',
    text: 'Schema-checked upgrades: old saves migrate cleanly or fail closed until declared.',
    to: '/docs/schema/schema-migration',
  },
  {
    id: 'A.02',
    title: 'Device WAL & encryption',
    text: 'Local snapshots, write-ahead journal, and optional on-device encryption.',
    to: '/docs/engine/persistence',
  },
  {
    id: 'A.03',
    title: 'Shared state partitions',
    text: 'Clans, treasuries, and limited stock coordinated safely across separate owners.',
    to: '/platform',
  },
  {
    id: 'A.04',
    title: 'Authoritative server time',
    text: 'Cooldowns, daily resets, and season windows check the server clock, not device time.',
  },
  {
    id: 'A.05',
    title: 'Postgres + object storage',
    text: 'Commit log in PostgreSQL with partition snapshots stored in S3/MinIO-compatible storage.',
  },
  {
    id: 'A.06',
    title: 'Role-gated support commands',
    text: 'Grants and economy corrections declared as audited schema commands gated by role.',
  },
  {
    id: 'A.07',
    title: 'Player data deletion',
    text: 'Erase a player partition on request and destroy associated encryption keys.',
  },
  {
    id: 'A.08',
    title: 'Compiled queries (ConjureDB)',
    text: 'AOT C# queries over declared indexes; identical compiled code on client and server.',
    to: '/data-layer',
  },
  {
    id: 'A.09',
    title: 'VS Code LSP tooling',
    text: 'Completion, go-to-definition, rename, diagnostics, and formatting for .conjure files.',
    to: '/docs/schema/schema-tooling',
  },
];

function CoreGuarantees(): ReactNode {
  return (
    <section className={`${styles.band} ${styles.bandAlt}`} aria-labelledby="guarantees-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 02"
            tag="CORE GUARANTEES"
            title="Four engineering guarantees, compiled in"
            titleId="guarantees-title"
            lead="Replace hand-rolled sync layers, fragile cross-partition escrow scripts, and UI refresh plumbing with code emitted from a single declarative model."
          />

          <div className={styles.pillarGrid}>
            {PILLARS.map(pillar => (
              <article key={pillar.id} className={styles.pillarCell}>
                <div className={styles.pillarMeta}>
                  <span className={styles.pillarId}>
                    {pillar.id} // {pillar.area}
                  </span>
                  <span className={styles.pillarSpec}>{pillar.spec}</span>
                </div>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
                <div className={styles.pillarLinks}>
                  {pillar.links.map(link => (
                    <Link key={link.to} to={link.to}>
                      {link.label} →
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className={styles.specTableWrap}>
            <div className={styles.specTableBar}>
              <span>SPEC // RUNTIME &amp; TOOLING</span>
              <span>ITEMS A.01 – A.09</span>
            </div>
            <ul className={styles.specGrid}>
              {DATASHEET.map(item => (
                <li key={item.id} className={styles.specCell}>
                  <div className={styles.specCellHead}>
                    <span className={styles.specId}>{item.id}</span>
                    {item.to ? (
                      <Link className={styles.specLink} to={item.to}>
                        {item.title} <span aria-hidden="true">↗</span>
                      </Link>
                    ) : (
                      <strong className={styles.specName}>{item.title}</strong>
                    )}
                  </div>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function OneSourceOfTruth(): ReactNode {
  useBrokenLinks().collectAnchor('one-schema');
  return (
    <section className={styles.band} id="one-schema" aria-labelledby="one-schema-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 03"
            tag="ONE SOURCE OF TRUTH"
            title="Delete the hand-wired sync layer"
            titleId="one-schema-title"
            lead="Client prediction and server authority drift whenever they live in two codebases. Declare state, views, and rules once — let the compiler emit both sides and the replay verifier between them."
            action={<Link className={styles.inlineLink} to="/how-it-works">Inside the compiler →</Link>}
          />
          <div className={styles.schematicFrame}>
            <div className={styles.schematicBar}>
              <span>FIG 03.A // TWO PROGRAMS → ONE SCHEMA</span>
              <span>CLIENT + ORLEANS SERVER</span>
            </div>
            <div className={styles.schematicBody}>
              <TangleToSchema />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TEST_CASES = [
  {
    code: 'CASE 01',
    module: 'CLAN_PIN',
    title: 'Offline clan bonus',
    summary: 'Pinned clan bonus stays active offline and verifies on reconnect without double payout.',
    img: '/img/clan-treasury/outpost.webp',
    pos: 'center 48%',
    to: '/demos#gameplay-example',
  },
  {
    code: 'CASE 02',
    module: 'AUCTION_DP1203',
    title: 'Auction payout safety',
    summary: 'Compiler diagnostic DP1203 refuses a payout that can fail after a sale commits.',
    img: '/img/auction-vault.webp',
    pos: 'center 42%',
    to: '/demos#auction-safety',
  },
  {
    code: 'CASE 03',
    module: 'SHOP_IVM',
    title: 'Reactive shop & stock',
    summary: 'Shared stock across currencies and payment priorities kept current via incremental view maintenance.',
    img: '/img/ashen-shop/market.webp',
    pos: 'center 46%',
    to: '/demos#reactive-ui',
  },
] as const;

const ARTICLES = [
  {
    code: 'ARTICLE 01',
    category: 'DISTRIBUTED STATE',
    title: 'A Borrow Checker for Game Economies',
    summary:
      'How cross-partition transfers cause crash gaps, double-spends, and broken refunds — and how Hold → Decide → Obligate + DP1203 catch them at compile time.',
    cta: 'Read breakdown',
    to: '/articles/borrow-checker-game-economies',
  },
  {
    code: 'ARTICLE 02',
    category: 'COMMERCE DESIGN',
    title: 'Why gems -= 500 Breaks Game Economies',
    summary:
      'Four refund failure modes found across 30+ design reviews — negative balances, bundle clawbacks, discounted pass rebuys, and out-of-order store events.',
    cta: 'Read design review',
    to: '/articles/four-refund-bugs',
  },
] as const;

// Figures counted in the Ashen Paths schema on 9 December 2026; recount before changing them.
function ProofAndNotes(): ReactNode {
  useBrokenLinks().collectAnchor('ashen-paths');
  const imgPrefix = useBaseUrl('/');
  return (
    <section className={`${styles.band} ${styles.bandAlt}`} id="ashen-paths" aria-labelledby="proof-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 04"
            tag="PROOF & ENGINEERING NOTES"
            title="Dogfooded on a real 179-table RPG"
            titleId="proof-title"
            lead="We build Ashen Paths — a full mid-core RPG — on Conjure to find where our abstractions break before studios hit them. Purchases, rewards, and upgrades are schema commands; battle simulation and UI stay in C#."
            action={<Link className={styles.inlineLink} to="/demos">Explore all interactive demos →</Link>}
          />

          {/* Part A — Ashen Paths Dogfooding Dossier */}
          <div className={styles.dossier}>
            <div className={styles.dossierBar}>
              <span>DOGFOOD DOSSIER // ASHEN_PATHS</span>
              <span>COUNTED: 9 DEC 2026</span>
            </div>

            <dl className={styles.dossierStats}>
              <div>
                <dt>179</dt>
                <dd>TABLES</dd>
              </div>
              <div>
                <dt>319</dt>
                <dd>COMMANDS</dd>
              </div>
              <div>
                <dt>284</dt>
                <dd>QUERIES · 86 REACTIVE</dd>
              </div>
              <div>
                <dt>28</dt>
                <dd>SCHEMA FILES · ~1 MB</dd>
              </div>
            </dl>

            <div className={styles.caseStrip}>
              {TEST_CASES.map(item => (
                <Link key={item.module} className={styles.caseCard} to={item.to}>
                  <div className={styles.caseHud}>
                    <span>{item.code}</span>
                    <span className={styles.caseModule}>{item.module}</span>
                  </div>
                  <div className={styles.caseMedia}>
                    <img
                      src={imgPrefix + item.img.slice(1)}
                      alt={item.title}
                      style={{objectPosition: item.pos}}
                      loading="lazy"
                    />
                    <span className={`${styles.reticle} ${styles.retTL}`} aria-hidden="true" />
                    <span className={`${styles.reticle} ${styles.retBR}`} aria-hidden="true" />
                  </div>
                  <div className={styles.caseBody}>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <span className={styles.caseLink}>Inspect demo →</span>
                  </div>
                </Link>
              ))}
            </div>

            <dl className={styles.dossierSpecs}>
              <div>
                <dt>CONTENT_SCOPE</dt>
                <dd>30 heroes, 12 companions, 20 chapters with 200 stages, 80 quests, 103 shop offers, 20 events.</dd>
              </div>
              <div>
                <dt>ACTIVE_SYSTEMS</dt>
                <dd>Campaign, arena with ladder and defense, summoning, forge, alchemy, artifacts and runes, guild, mail, season pass and level pass, quests, shops, VIP, events.</dd>
              </div>
            </dl>

            <div className={styles.dossierFoot}>
              <span>Counted on 9 December 2026. Today Ashen Paths runs offline on the client data layer.</span>
            </div>
          </div>

          {/* Part B — Engineering Notes / Deep Dives */}
          <div className={styles.notesWrap}>
            <div className={styles.notesBar}>
              <span>ENGINEERING NOTES // DEEP DIVES</span>
              <Link to="/articles">ALL ARTICLES →</Link>
            </div>
            <div className={styles.notesGrid}>
              {ARTICLES.map(article => (
                <Link key={article.to} className={styles.noteCard} to={article.to}>
                  <div className={styles.noteMeta}>
                    <span className={styles.noteCode}>{article.code}</span>
                    <span className={styles.noteSep} aria-hidden="true">//</span>
                    <span className={styles.noteCat}>{article.category}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.summary}</p>
                  <span className={styles.noteCta}>{article.cta} →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const STATUS_LEDGER = [
  {
    id: '01',
    label: 'WORKING TODAY',
    tone: 'ready' as const,
    marker: '[✓]',
    items: [
      'SchemaDSL compiler + VS Code editor tooling',
      'Compiled client data layer (ConjureDB: AOT/IL2CPP, IVM, WAL, snapshots)',
      'Ashen Paths 179-table economy running offline on the client data layer',
      'Orleans + Postgres + MinIO clan donation & mid-flight crash-recovery test (Duplicate on retry)',
    ],
  },
  {
    id: '02',
    label: 'IN PROGRESS',
    tone: 'progress' as const,
    marker: '[~]',
    items: [
      'Recorded end-to-end client-server tech demo',
      'Multi-node load & soak testing',
      'Moving Ashen Paths onto the live client-server loop',
    ],
  },
  {
    id: '03',
    label: 'INTENTIONALLY YOURS',
    tone: 'yours' as const,
    marker: '[→]',
    items: [
      'Unity rendering, combat feel, and UI layout',
      'Sign-in (auth) and platform store payment integrations',
      'Backend hosting (your .NET / Orleans / Postgres infrastructure)',
      'LiveOps dashboards, admin panels, and analytics',
    ],
  },
] as const;

function StatusFitLicensing(): ReactNode {
  useBrokenLinks().collectAnchor('licensing');
  useBrokenLinks().collectAnchor('contact');
  useBrokenLinks().collectAnchor('tech-demo');
  return (
    <section className={styles.band} id="licensing" aria-labelledby="licensing-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 05"
            tag="STATUS, FIT & LICENSING"
            title="Clear boundaries. Predictable terms."
            titleId="licensing-title"
            lead="One engineering ledger of what runs today, what is actively in progress, and what stays under your studio’s ownership."
          />

          {/* Unified STATUS & SCOPE ledger */}
          <div className={styles.ledgerWrap}>
            <div className={styles.ledgerBar}>
              <span>STATUS &amp; SCOPE MATRIX</span>
              <span>CURRENT MILESTONE: PRE-RELEASE</span>
            </div>
            <div className={styles.ledgerGrid}>
              {STATUS_LEDGER.map(col => (
                <div
                  key={col.id}
                  className={`${styles.ledgerCol} ${
                    col.tone === 'ready'
                      ? styles.ledgerReady
                      : col.tone === 'progress'
                        ? styles.ledgerProgress
                        : styles.ledgerYours
                  }`}>
                  <div className={styles.ledgerColHead}>
                    <span className={styles.ledgerNum}>{col.id}</span>
                    <h3>{col.label}</h3>
                  </div>
                  <ul className={styles.ledgerList}>
                    {col.items.map(text => (
                      <li key={text}>
                        <span className={styles.ledgerMarker} aria-hidden="true">{col.marker}</span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className={styles.bestFitBar}>
              <span className={styles.bestFitTag}>BEST FIT //</span>
              <p>
                A new Unity project (or minimal existing metagame) with progression, shops, passes,
                or clans, built by a team that wants to self-host on .NET.
              </p>
            </div>
          </div>

          {/* Planned licensing */}
          <div className={styles.licenseWrap}>
            <div className={styles.licenseBar}>
              <span>PLANNED LICENSING // STUDIO-OWNED INFRASTRUCTURE</span>
              <span>NO MANDATORY CLOUD</span>
            </div>
            <dl className={styles.licenseGrid}>
              <div>
                <span className={styles.licenseId}>L.01</span>
                <dt>One compiler license per game</dt>
                <dd>Pay from soft launch, not per concurrent player.</dd>
              </div>
              <div>
                <span className={styles.licenseId}>L.02</span>
                <dt>Self-hosted by design</dt>
                <dd>Run the backend on infrastructure you choose and pay for separately. No required Conjure cloud.</dd>
              </div>
              <div>
                <span className={styles.licenseId}>L.03</span>
                <dt>Source you can adapt</dt>
                <dd>While licensed, inspect and modify the runtime and server code. The compiler stays proprietary.</dd>
              </div>
            </dl>
          </div>

          {/* Upgraded #tech-demo Dispatch Terminal */}
          <div className={styles.terminalBox} id="tech-demo">
            <div className={styles.terminalBar}>
              <span>DISPATCH // TECH_DEMO_SIGNUP</span>
              <span>ONE EMAIL · NO DRIP SEQUENCE</span>
            </div>
            <div className={styles.terminalBody}>
              <div className={styles.terminalCopy}>
                <h3>Get the recorded client-server tech demo</h3>
                <p>
                  One walkthrough when it ships: a single <code>.conjure</code> schema compiling to
                  Unity and an Orleans cluster, offline play with tamper rejection, and a
                  mid-transfer host stop that settles once. One email, no drip sequence.
                </p>
              </div>
              <div className={styles.terminalFormCol}>
                {/* Plain HTML post: Buttondown may show its own confirmation or CAPTCHA page. */}
                <form
                  className={styles.signupForm}
                  action="https://buttondown.com/api/emails/embed-subscribe/mstislav"
                  method="post"
                  target="_blank">
                  <input type="hidden" name="tag" value="tech-demo" />
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="you@studio.com"
                    aria-label="Email address"
                  />
                  <button type="submit" className="button button--primary button--lg">
                    Notify me
                  </button>
                </form>
                <p className={styles.signupNote}>
                  <Link to="/privacy">How your email is used →</Link>
                </p>
              </div>
            </div>
          </div>

          {/* Founder Colophon */}
          <div className={styles.colophon} id="contact">
            <span className={styles.colophonTag}>COLOPHON // FOUNDER</span>
            <p className={styles.colophonText}>
              Built by <strong>Mstislav Pavlov</strong> ·{' '}
              <a href="mailto:mstislav@conjuredb.com">mstislav@conjuredb.com</a> ·{' '}
              <Link href={FOUNDER_LINKEDIN}>LinkedIn</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="A compiler for game economies — Unity .NET + Self-Hosted Orleans"
      description="Declare game state, commands, and reactive views once in a .conjure schema. Conjure emits plain AOT C# for Unity and a self-hosted Orleans backend with compile-time economy safety and offline replay.">
      <main className={styles.blueprintPage}>
        <Hero />
        <WorkbenchSection />
        <CoreGuarantees />
        <OneSourceOfTruth />
        <ProofAndNotes />
        <StatusFitLicensing />
      </main>
    </Layout>
  );
}
