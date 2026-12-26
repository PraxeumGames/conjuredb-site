import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import CodeBlock from '@theme/CodeBlock';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import styles from './platform.module.css';

const LAYERS = [
  {
    id: 'client',
    number: '01',
    layer: 'Client',
    runtime: '.NET on device',
    title: 'Instant feel and offline progression where the player is.',
    description:
      'The client stores local state and runs eligible gameplay rules on the device with zero network wait. Live views update every dependent UI element automatically whenever a wallet or shared stock changes.',
    boundary: 'Unity (IL2CPP / AOT-safe, zero reflection) is the primary target; the underlying .NET core has no Unity dependency.',
    links: [
      {url: '/data-layer', label: 'Client runtime & benchmarks'},
      {url: '/demos#gameplay-state', label: 'See frame state and progression'},
    ],
  },
  {
    id: 'sync',
    number: '02',
    layer: 'Sync',
    runtime: 'Journal & replay',
    title: 'Verify the actions, never trust the balance.',
    description:
      'While offline, the device records eligible player actions in a local journal. On reconnect, the server replays those actions using the exact same rules — confirming honest progress or rolling back tampered state.',
    boundary: 'Local prediction keeps menus responsive; it never grants authority over shared state.',
    links: [
      {url: '/demos#replay', label: 'See a tampered journal rejected'},
      {url: '/how-it-works#replay', label: 'How replay works under the hood'},
    ],
  },
  {
    id: 'server',
    number: '03',
    layer: 'Server',
    runtime: 'Self-hosted Orleans',
    title: 'Authoritative shared state without dupe bugs.',
    description:
      'Players, clans, and auction lots own separate partitions. When an action spans owners — like donating gold to a clan — Conjure reserves the player’s funds first, lets the clan decide, and finalizes the transfer cleanly through retries and restarts.',
    boundary: 'Cross-owner mutations run online. Retried requests keep the same operation identity so transfers settle once.',
    links: [{url: '/articles/borrow-checker-game-economies', label: 'Read the clan donation breakdown'}],
  },
] as const;

function RuntimeMap(): ReactNode {
  return (
    <figure className={styles.runtime} aria-labelledby="runtime-caption">
      <figcaption className={styles.mapHeader} id="runtime-caption">
        <span>Runtime map</span>
        <span>One model → Two runtimes</span>
      </figcaption>
      <div className={styles.schemaNode}>
        <span>Shared rules</span>
        <strong>Gameplay model</strong>
        <small>Tables, commands, ownership &amp; views</small>
      </div>
      <div className={styles.branch}>
        <span>Generates Unity client + Orleans server</span>
      </div>
      <nav className={styles.runtimeLinks} aria-label="Platform layers">
        <Link className={styles.runtimeNode} to="#client">
          <span>01 / Device</span>
          <strong>.NET client</strong>
          <small>Offline play &amp; reactive UI</small>
        </Link>
        <Link className={styles.runtimeNode} to="#server">
          <span>03 / Authority</span>
          <strong>Orleans server</strong>
          <small>Verified &amp; shared state</small>
        </Link>
        <Link className={styles.syncLink} to="#sync">
          <span>02 / Sync</span>
          <strong>Journal → Replay → Reconcile</strong>
        </Link>
      </nav>
    </figure>
  );
}

const BUILD_FLOW = [
  {
    label: 'You define',
    title: 'The game rules once',
    description:
      'Declare state, commands, and ownership in one place. For a clan donation, specify who pays, who receives the gold, and when the action must be refused.',
  },
  {
    label: 'Conjure handles',
    title: 'Client, sync, and server plumbing',
    description:
      'Conjure emits plain C# for Unity and your Orleans host — covering offline execution, journal verification, crash-safe retries, and cross-owner transfer coordination.',
  },
  {
    label: 'You own',
    title: 'Your engine, UI, and servers',
    description:
      'Keep your combat, rendering, UI, sign-in, and payments in ordinary C#. Host the Orleans + PostgreSQL backend on infrastructure you control, with zero per-CCU cloud tax.',
  },
] as const;

function BuildFlow(): ReactNode {
  return (
    <section id="build-flow" className={styles.buildFlow} aria-labelledby="build-flow-title">
      <div className="container">
        <div className={styles.sectionHead}>
          <div>
            <span className="cdb-kicker">01 · Division of labor</span>
            <h2 id="build-flow-title">What your team writes. What Conjure handles.</h2>
          </div>
          <p>
            Take a clan donation: here is where your game code ends and the generated
            infrastructure takes over.
          </p>
        </div>
        <ol className={styles.buildSteps} role="list">
          {BUILD_FLOW.map((step, index) => (
            <li className={styles.buildStep} key={step.label}>
              <span className={styles.buildLabel}>
                <span aria-hidden="true">0{index + 1}</span> {step.label}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function PlatformLayers(): ReactNode {
  return (
    <section className={styles.layers} aria-labelledby="layer-title">
      <div className="container">
        <div className={styles.sectionHead}>
          <div>
            <span className="cdb-kicker">03 · Authority boundary</span>
            <h2 id="layer-title">Where each responsibility lives.</h2>
          </div>
          <p>
            Local speed and server authority don’t have to fight once the boundary between player
            state and shared state is explicit.
          </p>
        </div>
        <div className={styles.layerList}>
          {LAYERS.map(layer => (
            <article id={layer.id} className={styles.layer} key={layer.id}>
              <div className={styles.layerIdentity}>
                <span>{layer.number}</span>
                <div>
                  <strong>{layer.layer}</strong>
                  <small>{layer.runtime}</small>
                </div>
              </div>
              <div className={styles.layerCopy}>
                <h3>{layer.title}</h3>
                <p>{layer.description}</p>
              </div>
              <div className={styles.layerDetail}>
                <span>The boundary</span>
                <p>{layer.boundary}</p>
                {layer.links.map(link => (
                  <Link key={link.url} to={link.url}>
                    {link.label} <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const DONATE_TO_CLAN = `command DonateToClan(amount: long) -> long {
    require @amount > 0 else InvalidAmount
    require me.Gold >= @amount else NotEnoughGold
    require me.ClanId != null else NotInClan
    require ClanMembership m (
        m.Clan == me.ClanId && m.Player == me.Id
    ) else NotInClan
    require Clan c (c.Id == me.ClanId) else NoClan
    update me { Gold -= @amount }
    update c { Treasury += @amount }
    return me.Gold
}`;

function RunningDemo(): ReactNode {
  return (
    <section id="running-demo" className={styles.evidence} aria-labelledby="running-demo-title">
      <div className={`container ${styles.evidenceGrid}`}>
        <div className={styles.evidenceCopy}>
          <span className="cdb-kicker">02 · Recovery test</span>
          <h2 id="running-demo-title">Surviving a host crash mid-transfer.</h2>
          <p>
            A clan donation updates two independent owners: the player’s purse and the clan’s
            treasury. We test this path directly against a running Orleans cluster backed by a
            PostgreSQL commit log and MinIO snapshot storage.
          </p>
          <Link to="/articles/borrow-checker-game-economies">
            Read the economy safety breakdown →
          </Link>
        </div>
        <div className={styles.run}>
          <div className={styles.runHeader}>
            <span aria-hidden="true" />
            <span>VERIFIED INTEGRATION SCENARIOS</span>
          </div>
          <dl>
            <div>
              <dt>Clan lifecycle</dt>
              <dd>Found and join a clan; reject duplicate clan names.</dd>
            </div>
            <div>
              <dt>Treasury rules</dt>
              <dd>Accept valid donations; refuse transfers exceeding the player’s available gold.</dd>
            </div>
            <div>
              <dt>Mid-flight host stop</dt>
              <dd>
                A host stops in the middle of a donation. The client retries the same operation;
                the server returns <code>Duplicate</code> and the gold moves exactly once.
              </dd>
            </div>
          </dl>
          <p className={styles.runNote}>
            Correctness &amp; crash-recovery harness · 2-node Orleans + PostgreSQL + MinIO ·
            multi-node soak benchmarks in progress.
          </p>
        </div>
        <div className={styles.trace}>
          <div>
            <span className="cdb-kicker">From rule to recovery</span>
            <h3>Two balance changes. One operation.</h3>
            <p>
              The studio writes only the game rule — who pays, who receives the gold, and when to
              refuse. No manual retry queue or compensating refund code.
            </p>
            <CodeBlock language="conjure" title="DonateToClan · shared rule">
              {DONATE_TO_CLAN}
            </CodeBlock>
          </div>
          <div className={styles.traceSteps}>
            <ol>
              <li>
                <strong>Hold before deciding.</strong> Reserve gold on the player so it cannot be
                double-spent while the request is in flight, then validate membership and credit
                the clan at the decision step.
              </li>
              <li>
                <strong>Carry operation identity.</strong> The generated client API and Orleans
                host track each transfer by operation ID across retries.
              </li>
              <li>
                <strong>Settle once through crashes.</strong> If a host stops mid-transfer and the
                client retries, the server responds <code>Duplicate</code> instead of applying the
                debit or credit a second time.
              </li>
            </ol>
            <Link to="/demos#auction-safety">
              Try the auction payout safety demo →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Scope(): ReactNode {
  return (
    <section className={styles.scope} id="scope" aria-labelledby="scope-title">
      <div className="container">
        <div className={styles.sectionHead}>
          <div>
            <span className="cdb-kicker">04 · Evaluating Conjure</span>
            <h2 id="scope-title">A game-state engine, not a backend plug-in.</h2>
          </div>
          <p>
            Conjure owns your game’s state, rules, and sync boundary, so it fits best on a new
            project — or one whose metagame is still small.
          </p>
        </div>
        <dl className={styles.scopeList}>
          <div>
            <dt>Explore today</dt>
            <dd>
              Try the <Link to="/demos">interactive problem demos</Link> in the browser, read the{' '}
              <Link to="/articles/borrow-checker-game-economies">economy safety breakdown</Link>,
              or inspect the <Link to="/docs/getting-started">client engine tutorial</Link> for
              local .NET usage.
            </dd>
          </div>
          <div>
            <dt>Tech demo &amp; pilots</dt>
            <dd>
              A recorded end-to-end client-server tech demo is in preparation, with studio pilots
              following after. Your team keeps sign-in, store payments, LiveOps dashboards, and
              hosting under its own control.
            </dd>
          </div>
        </dl>
        <div className={styles.scopeCta}>
          <div>
            <strong>Ready to see the Unity + Orleans loop end-to-end?</strong>
            <p>Leave your email for one link when the recorded walkthrough ships, or explore the browser scenarios today.</p>
          </div>
          <div className={styles.scopeActions}>
            <Link className="button button--primary button--lg" to="/#tech-demo">
              Get the tech demo
            </Link>
            <Link className="button button--secondary button--lg" to="/demos">
              Interactive demos →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Platform(): ReactNode {
  const anchors = useBrokenLinks();
  for (const id of ['build-flow', 'client', 'sync', 'server', 'running-demo', 'scope']) {
    anchors.collectAnchor(id);
  }
  return (
    <Layout
      title="Platform | AOT Game-State Engine"
      description="How Conjure's AOT Game-State Engine splits instant offline play on Unity / .NET from authoritative shared state on your self-hosted Orleans server.">
      <main>
        <header className={styles.hero}>
          <div className={`container ${styles.heroGrid}`}>
            <div>
              <span className="cdb-kicker">Conjure · AOT Game-State Engine</span>
              <h1>What runs on the device. What stays on your server.</h1>
              <p>
                Follow how one AOT Game-State Engine spans instant offline play in Unity / .NET and
                authoritative shared state on your self-hosted Orleans backend.
              </p>
              <div className={styles.actions}>
                <Link className="button button--primary button--lg" to="#build-flow">
                  See the workflow
                </Link>
                <Link className="button button--secondary button--lg" to="#running-demo">
                  Inspect recovery test
                </Link>
              </div>
              <div className={styles.heroStatus}>
                <span /> In development · AOT / IL2CPP-ready for .NET &amp; Unity · Self-hosted Orleans
              </div>
            </div>
            <RuntimeMap />
          </div>
        </header>
        <BuildFlow />
        <RunningDemo />
        <PlatformLayers />
        <Scope />
      </main>
    </Layout>
  );
}
