import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {FOUNDER_LINKEDIN} from '@site/src/components/LinkedInContact';
import ProblemExplorer from '@site/src/components/ProblemExplorer';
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

const HERO_SPECS = [
  {
    label: '.NET / UNITY CLIENT',
    text: 'AOT / IL2CPP-ready C# (zero reflection, no JIT) · offline journal · reactive UI.',
    tone: 'gold' as const,
  },
  {
    label: 'SELF-HOSTED SERVER',
    text: '.NET Orleans + PostgreSQL + S3 snapshots you control · zero per-CCU tax.',
    tone: 'server' as const,
  },
  {
    label: 'REAL-GAME SCOPE',
    text: '179 tables & 319 commands built in Ashen Paths (client engine live offline today).',
    tone: 'gold' as const,
  },
] as const;

function Hero(): ReactNode {
  return (
    <header className={styles.heroBand}>
      <div className={styles.rail}>
        <div className={styles.heroGrid}>
          {/* Left column: Problem & Outcome First */}
          <div className={styles.heroSpec}>
            <div className={styles.specStrip}>
              <span className={styles.specBrand}>CONJURE</span>
              <span className={styles.specSlash} aria-hidden="true">//</span>
              <span className={styles.specClient}>AOT GAME-STATE ENGINE</span>
              <span className={styles.specPlus} aria-hidden="true">·</span>
              <span className={styles.specServer}>.NET / UNITY</span>
            </div>

            <div className={styles.heroCopy}>
              <h1 className={styles.heroTitle}>
                Build game state once.
                <span>Without sync drift or economy bugs.</span>
              </h1>
              <p className={styles.heroLead}>
                Conjure is an <strong>AOT Game-State Engine for .NET and Unity</strong>. Shops,
                passes, upgrades, clans, auctions — instead of implementing every rule twice and
                chasing dupe bugs, retries, and stale UI, define your game state once and run it on
                an offline-first Unity client and a self-hosted .NET server.
              </p>
              <div className={styles.heroCtas}>
                <Link className="button button--primary button--lg" to="#tech-demo">
                  Get the tech demo
                </Link>
                <Link className="button button--secondary button--lg" to="#problems">
                  See the problems we solve ↓
                </Link>
              </div>
            </div>

            <div className={styles.statusBar}>
              <span className={styles.statusDot} aria-hidden="true" />
              <span>PRE-RELEASE · 179-TABLE CLIENT IN ASHEN PATHS · SERVER RECOVERY TESTED</span>
            </div>
          </div>

          {/* Right column: Framed Runtime Viewport + Studio Architecture Spec */}
          <div className={styles.heroViewportCol}>
            <div className={styles.viewportHud}>
              <span>ASHEN PATHS · CINDERWOOD REACH</span>
              <span className={styles.hudMode}>OFFLINE CLIENT · SELF-HOSTED SERVER</span>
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
              <div className={styles.viewportOverlay}>
                <span className={styles.viewportTag}>REF GAME · ASHEN PATHS</span>
                <div className={styles.viewportTelemetry} aria-hidden="true">
                  <span className={styles.telClient}>LOCAL JOURNAL: +60g · 0ms</span>
                  <span className={styles.telServer}>SERVER: op #8f4a verified</span>
                </div>
              </div>
            </div>

            <div className={styles.outcomeDock} aria-label="AOT Game-State Engine architecture at a glance">
              <div className={styles.outcomeHead}>
                <span>AOT GAME-STATE ENGINE · AT A GLANCE</span>
                <span>ONE SET OF RULES</span>
              </div>
              <dl className={styles.outcomeList}>
                {HERO_SPECS.map(item => (
                  <div
                    key={item.label}
                    className={
                      item.tone === 'server' ? styles.outcomeRowServer : styles.outcomeRowGold
                    }>
                    <dt>{item.label}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function ProblemsSection(): ReactNode {
  useBrokenLinks().collectAnchor('problems');
  return (
    <section className={styles.band} id="problems" aria-labelledby="problems-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 01"
            tag="PROBLEMS WE SOLVE"
            title="The bugs that eat months of live-ops"
            titleId="problems-title"
            lead="Four production failures every studio hits when building a metagame — click through each scenario to test what happens when client, server, and pre-ship checks run from one set of rules."
            action={<Link className={styles.inlineLink} to="/demos">Try all interactive demos →</Link>}
          />
          <ProblemExplorer />
        </div>
      </div>
    </section>
  );
}

function RootCause(): ReactNode {
  useBrokenLinks().collectAnchor('one-schema');
  return (
    <section className={`${styles.band} ${styles.bandAlt}`} id="one-schema" aria-labelledby="one-schema-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 02"
            tag="ROOT CAUSE"
            title="Why every feature takes twice as long"
            titleId="one-schema-title"
            lead="The client needs each rule to feel instant and work offline. The server needs it to stop cheats. Keeping two separate implementations in step — plus the glue between them — is where bugs and delays multiply."
            action={<Link className={styles.inlineLink} to="/how-it-works">How it works under the hood →</Link>}
          />
          <div className={styles.schematicFrame}>
            <div className={styles.schematicBar}>
              <span>FIG 02.A // TWO PROGRAMS → ONE SET OF RULES</span>
              <span>CLIENT + SELF-HOSTED SERVER</span>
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

const ALSO_HANDLED: {id: string; title: string; text: string; to?: string; linkLabel?: string}[] = [
  {
    id: 'A.01',
    title: 'Save migrations',
    text: 'When game data changes between patches, old player saves still load — or flag missing migration steps before shipping.',
    to: '/docs/schema/schema-migration',
    linkLabel: 'Migration docs',
  },
  {
    id: 'A.02',
    title: 'Device saves & encryption',
    text: 'Local snapshots, crash-safe journaling, and optional on-device encryption without hand-rolling file formats.',
    to: '/docs/engine/persistence',
    linkLabel: 'Persistence docs',
  },
  {
    id: 'A.03',
    title: 'Shared state across players',
    text: 'Clans, treasuries, and limited-stock shops where one player action safely updates shared records.',
    to: '/platform',
    linkLabel: 'Platform overview',
  },
  {
    id: 'A.04',
    title: 'Server clock',
    text: 'Cooldowns, daily resets, and season windows check server time so players cannot skip timers by changing device clocks.',
  },
  {
    id: 'A.05',
    title: 'Postgres + snapshot storage',
    text: 'Player state persists cleanly in PostgreSQL with snapshots stored in S3-compatible object storage you own.',
  },
  {
    id: 'A.06',
    title: 'Role-gated support commands',
    text: 'Customer support grants and economy fixes run through audited, role-restricted commands instead of raw database edits.',
  },
  {
    id: 'A.07',
    title: 'Player data deletion',
    text: 'Erase a player’s records on request and destroy their encryption keys cleanly for GDPR and store compliance.',
  },
  {
    id: 'A.08',
    title: 'Fast AOT queries (IL2CPP-safe)',
    text: 'Zero-reflection inventory lookups, shop filters, and leaderboards stay inside mobile frame budgets and run identically on the server.',
    to: '/data-layer',
    linkLabel: 'Client runtime & benchmarks',
  },
  {
    id: 'A.09',
    title: 'VS Code editor support',
    text: 'Autocomplete, go-to-definition, rename, and inline formula safety checks while writing your game rules in VS Code.',
    to: '/docs/schema/schema-tooling',
    linkLabel: 'Tooling docs',
  },
  {
    id: 'A.10',
    title: 'Pre-ship economy & formula checks',
    text: 'Catch unbounded reward loops with replayable witnesses and prove numeric bounds for overflow and divide-by-zero before launch.',
    to: '/demos#pre-ship-verifier',
    linkLabel: 'Try verifier demo',
  },
  {
    id: 'A.11',
    title: 'UI availability & live preview',
    text: 'Derive button eligibility directly from the compiled command and preview exact balance/stat changes with zero live writes.',
    to: '/docs/advanced/game-state-compiler',
    linkLabel: 'Compiler guide',
  },
  {
    id: 'A.12',
    title: 'Patch impact & offline trace',
    text: 'Check balance-sheet hot-reload safety and blast radius before publishing, and explain disputed grants offline without production audit logs.',
    to: '/articles/proving-a-500-command-rpg-economy',
    linkLabel: 'Read Ashen case study',
  },
];

function AlsoHandled(): ReactNode {
  return (
    <section className={styles.band} aria-labelledby="also-handled-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 03"
            tag="ALSO HANDLED FOR YOU"
            title="The plumbing your team stops building"
            titleId="also-handled-title"
            lead="Every live game ends up rebuilding these twelve pieces of infrastructure by hand. Conjure handles them out of the box."
          />

          <div className={styles.specTableWrap}>
            <div className={styles.specTableBar}>
              <span>INCLUDED INFRASTRUCTURE · STUDIO PLUMBING</span>
              <span>ITEMS A.01 – A.12</span>
            </div>
            <ul className={styles.specGrid}>
              {ALSO_HANDLED.map(item => (
                <li key={item.id} className={styles.specCell}>
                  <div className={styles.specCellHead}>
                    <span className={styles.specId}>{item.id}</span>
                    <strong className={styles.specName}>{item.title}</strong>
                  </div>
                  <p>{item.text}</p>
                  {item.to && (
                    <Link className={styles.specMore} to={item.to}>
                      {item.linkLabel ?? 'Details'} →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const TEST_CASES = [
  {
    code: 'SYSTEM 01',
    module: 'CLAN_PROGRESSION',
    title: 'Ashwood Outpost & Clan Buffs',
    summary: 'Passive guild modifiers travel offline with a freshness window and reconcile cleanly when players return.',
    img: '/img/clan-treasury/outpost.webp',
    pos: 'center 48%',
    to: '/demos#gameplay-example',
  },
  {
    code: 'SYSTEM 02',
    module: 'NIGHT_MARKET',
    title: 'Player-to-Player Auction House',
    summary: 'Three independent owners — buyer, auction lot, and seller — settled without stranded payouts.',
    img: '/img/auction-vault.webp',
    pos: 'center 42%',
    to: '/demos#auction-safety',
  },
  {
    code: 'SYSTEM 03',
    module: 'QUARTERMASTER',
    title: '103-Offer Multi-Currency Store',
    summary: 'Shared shelf limits and fallback ad-to-key buttons kept current across gold, gems, and guild marks.',
    img: '/img/ashen-shop/market.webp',
    pos: 'center 46%',
    to: '/demos#reactive-ui',
  },
] as const;

const ARTICLES = [
  {
    code: 'ESSAY 01',
    category: 'SYSTEM DESIGN · AI',
    title: 'Programmers aren’t dying — they’re designing “closed worlds”',
    summary:
      'Why solving the AI validation problem means trading sprawling imperative boilerplate for tight, verifiable domain rules.',
    cta: 'Read essay',
    to: '/articles/designing-closed-worlds',
  },
  {
    code: 'CASE STUDY 02',
    category: 'PRE-SHIP VERIFICATION · ASHEN',
    title: 'What a compiler can prove about a 500-command RPG economy before launch',
    summary:
      'Real verifier numbers on Ashen (503 commands, 400 views): a 3.1s gold-loop catch, 48 replayed overflow/div-by-zero bugs, 65 duplicated UI guards, and static server work budgets.',
    cta: 'Read case study',
    to: '/articles/proving-a-500-command-rpg-economy',
  },
  {
    code: 'CASE STUDY 03',
    category: 'TRANSFERS & DUPES',
    title: 'Why cross-partition transfers dupe or lose currency',
    summary:
      'A Borrow Checker for Game Economies: crash gaps, double-spends, and stuck auction payouts — and how to eliminate them before launch.',
    cta: 'Read breakdown',
    to: '/articles/borrow-checker-game-economies',
  },
  {
    code: 'DESIGN REVIEW 04',
    category: 'STORE REFUNDS (RFC)',
    title: 'Why gems -= 500 breaks store refunds',
    summary:
      'Proposed commerce design review covering four refund failure modes: negative balances, bundle clawbacks, discounted pass rebuys, and out-of-order webhooks.',
    cta: 'Read design review',
    to: '/articles/four-refund-bugs',
  },
] as const;

// Figures counted in the Ashen Paths schema on 9 December 2026; recount before changing them.
function RealGameProof(): ReactNode {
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
            tag="BUILT ON A REAL GAME"
            title="Tested on a 179-table RPG before you touch it"
            titleId="proof-title"
            lead="We build Ashen Paths — a full mid-core RPG — on Conjure so real game complexity tests every edge case before studios hit it. Purchases, rewards, and upgrades live in shared rules; battle simulation and UI stay in C#."
            action={<Link className={styles.inlineLink} to="/demos">Try all interactive demos →</Link>}
          />

          {/* Ashen Paths Build Dossier */}
          <div className={styles.dossier}>
            <div className={styles.dossierBar}>
              <span>REFERENCE GAME // ASHEN PATHS</span>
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
              <div>
                <dt>VERIFIER_RUN</dt>
                <dd>
                  Full distributed Ashen corpus (322 tables, 503 commands, 400 views, 74 schema files): caught a real <code>+600g</code> chest arbitrage loop in 3.1s, 48 replayed overflow/div-by-zero bugs (79/79 exact witnesses), 65/386 UI views duplicating command checks, and 108/503 zero-alloc commands statically proved.{' '}
                  <Link to="/articles/proving-a-500-command-rpg-economy">Full metrics →</Link>
                </dd>
              </div>
            </dl>

            <div className={styles.dossierFoot}>
              <span>Counted on 9 December 2026. Today Ashen Paths runs offline on the client runtime.</span>
            </div>
          </div>

          {/* Engineering Notes & Deep Dives */}
          <div className={styles.notesWrap}>
            <div className={styles.notesBar}>
              <span>DEEP DIVES // SYSTEM DESIGN &amp; ECONOMY FAILURE MODES</span>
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
      'Game rules language & VS Code editor tooling',
      'AOT client runtime (IL2CPP-safe, offline progression, instant UI updates, encrypted local saves)',
      'Pre-ship verifier CLI: economy loop checks, exact-replayed numeric bounds, LiveOps content-diff, and offline provenance',
      'Ashen Paths full 179-table economy running offline today',
      'Self-hosted Orleans + Postgres + MinIO clan donation & mid-flight crash-recovery test',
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
    label: 'YOUR STUDIO OWNS',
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
            title="Where Conjure is today. How studios license it."
            titleId="licensing-title"
            lead="Plain boundaries on what runs today, what is in progress, and what stays under your studio’s control."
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
                A new .NET or Unity project (or minimal existing metagame) with progression, shops,
                passes, or clans, built by a team that wants to self-host on .NET.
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
                <dt>One license per game</dt>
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

          {/* #tech-demo Dispatch Terminal */}
          <div className={styles.terminalBox} id="tech-demo">
            <div className={styles.terminalBar}>
              <span>DISPATCH // TECH_DEMO_SIGNUP</span>
              <span>ONE EMAIL · NOTHING ELSE</span>
            </div>
            <div className={styles.terminalBody}>
              <div className={styles.terminalCopy}>
                <h3>Get the recorded client-server tech demo</h3>
                <p>
                  We’re recording an unedited walkthrough of Unity talking to a self-hosted Orleans
                  cluster from one set of rules. Leave your email and we’ll send one link when it
                  is live.
                </p>
                <p className={styles.directWalkthrough}>
                  Starting a new Unity project now?{' '}
                  <a href="mailto:mstislav@conjuredb.com?subject=Conjure%20architecture%20walkthrough">
                    Email Mstislav for a 20-minute architecture walkthrough →
                  </a>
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
      title="AOT Game-State Engine for .NET & Unity"
      description="Conjure is an AOT Game-State Engine for .NET and Unity. Define game state and rules once for offline-first Unity clients and self-hosted .NET servers — without sync drift or dupe bugs.">
      <main className={styles.blueprintPage}>
        <Hero />
        <ProblemsSection />
        <RootCause />
        <AlsoHandled />
        <RealGameProof />
        <StatusFitLicensing />
      </main>
    </Layout>
  );
}
