import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {FOUNDER_LINKEDIN} from '@site/src/components/LinkedInContact';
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
          {/* Left column: Engine Specification */}
          <div className={styles.heroSpec}>
            <div className={styles.specStrip}>
              <span className={styles.specBrand}>CONJURE</span>
              <span className={styles.specSlash} aria-hidden="true">//</span>
              <span className={styles.specClient}>.NET CLIENT</span>
              <span className={styles.specPlus} aria-hidden="true">+</span>
              <span className={styles.specServer}>ORLEANS SERVER</span>
            </div>

            <div className={styles.heroCopy}>
              <h1 className={styles.heroTitle}>
                One set of game rules.
                <span>Client and server.</span>
              </h1>
              <p className={styles.heroLead}>
                Shops, passes, clans: today each rule is written for the client, again for the
                server, then kept in step. With Conjure your team writes it once and gets Unity
                client code and a game server you host yourself.
              </p>
              <div className={styles.heroCtas}>
                <Link className="button button--primary button--lg" to="#tech-demo">
                  Get the tech demo when it ships
                </Link>
                <Link className="button button--secondary button--lg" to="#one-schema">
                  See how it works ↓
                </Link>
              </div>
            </div>

            <div className={styles.statusBar}>
              <span className={styles.statusDot} aria-hidden="true" />
              <span>STATUS: IN DEVELOPMENT · TECH DEMO IN PREPARATION</span>
            </div>
          </div>

          {/* Right column: Framed Runtime Viewport + Docked SchemaDSL */}
          <div className={styles.heroViewportCol}>
            <div className={styles.viewportHud}>
              <span>VIEWPORT // ASHEN_PATHS · CINDERWOOD_REACH</span>
              <span className={styles.hudMode}>MODE: DETERMINISTIC</span>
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
                <span className={styles.codeMeta}>SCHEMADSL · CLAN TRANSFER</span>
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

function Problem(): ReactNode {
  useBrokenLinks().collectAnchor('one-schema');
  return (
    <section className={styles.band} id="one-schema" aria-labelledby="problem-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 01"
            tag="THE PROBLEM"
            title="Every game rule gets written twice"
            titleId="problem-title"
            lead="The client needs the rule to feel instant and to work offline. The server needs it to stop cheats. Two programs have to agree on one rule, and every place they differ is a bug or an exploit."
            action={<Link className={styles.inlineLink} to="/how-it-works">How the compiler does it →</Link>}
          />
          <div className={styles.schematicFrame}>
            <div className={styles.schematicBar}>
              <span>FIG 01.A // TWO PROGRAMS → ONE SCHEMA</span>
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

// Each capability cell names something a studio builds by hand today and links to where the site shows it.
const REPLACES = [
  {
    id: '01',
    tag: 'COMPILER',
    title: 'The second copy of each rule',
    text: 'One schema compiles to Unity client code and to the server. There is no second implementation to keep in step.',
    to: '/how-it-works',
    more: 'How the compiler works',
  },
  {
    id: '02',
    tag: 'OFFLINE JOURNAL',
    title: 'Offline mode',
    text: 'The client keeps playing from a local journal. On reconnect the server replays the journal with the same rules.',
    to: '/demos#replay',
    more: 'See the replay',
  },
  {
    id: '03',
    tag: 'REPLAY VERIFY',
    title: 'Cheat checks for each feature',
    text: 'A forged or altered action does not survive the server’s replay. It is rejected and the reward is not granted.',
    to: '/platform#sync',
    more: 'What the server verifies',
  },
  {
    id: '04',
    tag: 'RECOVERY',
    title: 'Retry and crash handling',
    text: 'A request that arrives twice, or a host that stops in the middle of a transfer, still moves the currency once.',
    to: '/platform#running-demo',
    more: 'See the recovery test',
  },
  {
    id: '05',
    tag: 'ECONOMY SAFETY',
    title: 'Transfer bugs between players',
    text: 'The compiler refuses to build a transfer that could lose or duplicate currency.',
    to: '/articles/borrow-checker-game-economies',
    more: 'Read the breakdown',
  },
  {
    id: '06',
    tag: 'REACTIVE IVM',
    title: 'Screen refresh code',
    text: 'Screens bind to queries. When a balance changes, the rows that depend on it update by themselves.',
    to: '/demos#companions',
    more: 'Try it',
  },
] as const;

const ALSO_COVERED: {id: string; title: string; text: string; to?: string}[] = [
  {
    id: 'A.01',
    title: 'Save migrations',
    text: 'When a table changes between releases, old saves still load, or the load stops until you declare the migration.',
    to: '/docs/schema/schema-migration',
  },
  {
    id: 'A.02',
    title: 'Saves on the device',
    text: 'Snapshots, a write-ahead journal and optional encryption.',
    to: '/docs/engine/persistence',
  },
  {
    id: 'A.03',
    title: 'State shared between players',
    text: 'Clans, a treasury, a limited stock. One command can change several players.',
    to: '/platform',
  },
  {
    id: 'A.04',
    title: 'Server time',
    text: 'Cooldowns, daily resets and season windows check the server clock, not the device clock.',
  },
  {
    id: 'A.05',
    title: 'Server storage',
    text: 'Player state is kept in Postgres, with snapshots in object storage.',
  },
  {
    id: 'A.06',
    title: 'Support commands',
    text: 'Grants and corrections are schema commands limited by role.',
  },
  {
    id: 'A.07',
    title: 'Player data deletion',
    text: 'The server erases a player on request and destroys their keys.',
  },
  {
    id: 'A.08',
    title: 'Fast queries on both sides',
    text: 'Declared queries compile to C# at build time and use the indexes you declare. The server runs the same compiled queries and commands as the client.',
    to: '/data-layer',
  },
  {
    id: 'A.09',
    title: 'Editor support',
    text: 'Completion, go to definition, rename and formatting for schema files in VS Code.',
    to: '/docs/schema/schema-tooling',
  },
];

function Replaces(): ReactNode {
  return (
    <section className={`${styles.band} ${styles.bandAlt}`} aria-labelledby="replaces-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 02"
            tag="CAPABILITIES"
            title="What your team stops building"
            titleId="replaces-title"
            lead="Six infrastructure subsystems studios normally write twice and maintain across every metagame feature — generated from one schema."
          />

          <div className={styles.capGrid}>
            {REPLACES.map(item => (
              <Link key={item.id} className={styles.capCell} to={item.to}>
                <div className={styles.capMeta}>
                  <span className={styles.capNum}>{item.id}</span>
                  <span className={styles.capTag}>{item.tag}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className={styles.capMore}>{item.more} →</span>
              </Link>
            ))}
          </div>

          <div className={styles.specTableWrap}>
            <div className={styles.specTableBar}>
              <span>SPEC // ALSO COVERED</span>
              <span>ITEMS A.01 – A.09</span>
            </div>
            <ul className={styles.specGrid}>
              {ALSO_COVERED.map(item => (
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

// Figures counted in the Ashen Paths schema on 9 December 2026; recount before changing them.
function AshenScale(): ReactNode {
  const imgPrefix = useBaseUrl('/');
  return (
    <section className={styles.band} aria-labelledby="ashen-scale-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 03"
            tag="REFERENCE BUILD"
            title="A whole game economy in one schema"
            titleId="ashen-scale-title"
            lead="Ashen Paths is the game we build on Conjure to find where it breaks. Purchases, rewards and upgrades are schema commands; battle simulation and UI stay in C#."
            action={<Link className={styles.inlineLink} to="/demos">Explore all interactive demos →</Link>}
          />

          <div className={styles.dossier}>
            <div className={styles.dossierBar}>
              <span>BUILD DOSSIER // ASHEN_PATHS</span>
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
              <span>Counted on 9 December 2026. Today the game runs offline on the client data layer.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fit(): ReactNode {
  return (
    <section className={`${styles.band} ${styles.bandAlt}`} aria-labelledby="fit-title">
      <div className={styles.rail}>
        <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden="true">+</span>
        <span className={`${styles.tick} ${styles.tickTR}`} aria-hidden="true">+</span>
        <div className={styles.railPad}>
          <SectionHeader
            code="SEC 04"
            tag="FIT MATRIX"
            title="Is it for your game?"
            titleId="fit-title"
            lead="Honest scope boundaries for studios evaluating Conjure today."
          />

          <div className={styles.fitMatrix}>
            <div className={`${styles.fitPane} ${styles.fitGood}`}>
              <div className={styles.fitHead}>
                <span className={styles.fitBadgeGood}>IN SCOPE</span>
                <h3>A good fit</h3>
              </div>
              <ul className={styles.fitList}>
                <li>
                  <span className={styles.markGood} aria-hidden="true">[+]</span>
                  <span>A Unity game with a metagame: progression, shops, passes, clans.</span>
                </li>
                <li>
                  <span className={styles.markGood} aria-hidden="true">[+]</span>
                  <span>A new project, or a game whose metagame is still minimal.</span>
                </li>
                <li>
                  <span className={styles.markGood} aria-hidden="true">[+]</span>
                  <span>A team that wants to host its own backend on .NET.</span>
                </li>
              </ul>
            </div>

            <div className={`${styles.fitPane} ${styles.fitOut}`}>
              <div className={styles.fitHead}>
                <span className={styles.fitBadgeOut}>OUT OF SCOPE TODAY</span>
                <h3>Not included today</h3>
              </div>
              <ul className={styles.fitList}>
                <li>
                  <span className={styles.markOut} aria-hidden="true">[—]</span>
                  <span>Sign-in and payment integrations: your studio supplies them.</span>
                </li>
                <li>
                  <span className={styles.markOut} aria-hidden="true">[—]</span>
                  <span>LiveOps tools, admin panels and analytics.</span>
                </li>
                <li>
                  <span className={styles.markOut} aria-hidden="true">[—]</span>
                  <span>Public access: there is no public release yet.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CommercialModel(): ReactNode {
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
            tag="LICENSING"
            title="How studios would pay for Conjure"
            titleId="licensing-title"
            lead="Planned licensing terms built around studio ownership and predictable costs."
          />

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

          <div className={styles.terminalBox} id="tech-demo">
            <div className={styles.terminalBar}>
              <span>DISPATCH // TECH_DEMO_SIGNUP</span>
              <span>ONE EMAIL WHEN IT SHIPS</span>
            </div>
            <div className={styles.terminalBody}>
              <div className={styles.terminalCopy}>
                <h3>Get the tech demo when it ships</h3>
                <p>A recorded client-server demo is in preparation. One email when it is out.</p>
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
      title="Game infrastructure for small and mid-size studios"
      description="Conjure generates a .NET client and self-hosted Orleans backend from one game model, with offline progression and shared online state.">
      <main className={styles.blueprintPage}>
        <Hero />
        <Problem />
        <Replaces />
        <AshenScale />
        <Fit />
        <CommercialModel />
      </main>
    </Layout>
  );
}
