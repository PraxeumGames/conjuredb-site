import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import CodeBlock from '@theme/CodeBlock';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import styles from './platform.module.css';

const LAYERS = [
  {
    id: 'client', number: '01', layer: 'Client', runtime: '.NET on device',
    title: 'Run the game where the player is.',
    description: 'The client stores local state and runs eligible gameplay rules on the device. Reactive views update the UI when their results change, without the game wiring a refresh for every input.',
    boundary: 'Unity is the primary integration target, not a requirement of the .NET core.',
    links: [{url: '/data-layer', label: 'Client data layer'}, {url: '/demos#gameplay-state', label: 'See frame state and progression'}],
  },
  {
    id: 'sync', number: '02', layer: 'Sync', runtime: 'Journal and replay',
    title: 'Verify the action, not the balance.',
    description: 'The device records eligible actions in a journal. On reconnect, the authoritative server re-executes them with the same compiled rules. It confirms the result or reconciles the device with server state.',
    boundary: 'A device can show predicted progress. That does not make it the authority for shared state.',
    links: [{url: '/how-it-works#replay', label: 'How replay works'}, {url: '/demos#replay', label: 'See a rejected journal'}],
  },
  {
    id: 'server', number: '03', layer: 'Server', runtime: 'Self-hosted Orleans',
    title: 'Keep shared state authoritative.',
    description: 'Players and clans own separate partitions. For supported changes across owners, the compiler generates coordination. A clan donation reserves the player’s gold, lets the clan decide and finishes an accepted transfer.',
    boundary: 'Shared mutations such as clan donations run online. A retried request keeps the same operation identity.',
    links: [{url: '/articles/borrow-checker-game-economies', label: 'Read the clan donation breakdown'}],
  },
] as const;

function RuntimeMap(): ReactNode {
  return (
    <figure className={styles.runtime} aria-labelledby="runtime-caption">
      <figcaption className={styles.mapHeader} id="runtime-caption">
        <span>Runtime map</span><span>Build time → Play time</span>
      </figcaption>
      <div className={styles.schemaNode}>
        <span>Build time</span>
        <strong>Gameplay schema</strong>
        <small>State, commands and ownership</small>
      </div>
      <div className={styles.branch}><span>Compiler emits C#</span></div>
      <nav className={styles.runtimeLinks} aria-label="Platform layers">
        <Link className={styles.runtimeNode} to="#client"><span>01 / Device</span><strong>.NET client</strong><small>Local play and UI</small></Link>
        <Link className={styles.runtimeNode} to="#server"><span>03 / Authority</span><strong>Orleans server</strong><small>Verified and shared state</small></Link>
        <Link className={styles.syncLink} to="#sync"><span>02 / Sync</span><strong>Journal → Replay → Reconcile</strong></Link>
      </nav>
    </figure>
  );
}

const BUILD_FLOW = [
  {
    label: 'You describe', title: 'The game rules',
    description: 'Declare state, commands and ownership in a schema. For a donation, say which player pays, which clan receives the gold and when the command must be refused.',
  },
  {
    label: 'Conjure generates', title: 'Client and server code',
    description: 'The compiler emits C# for the .NET client and Orleans host. It generates how supported commands run, how offline actions are verified, and how the server coordinates a donation across owners.',
  },
  {
    label: 'You integrate', title: 'Your game and deployment',
    description: 'Keep your engine and UI. Bind game actions and views to the generated client. Host the Orleans backend on your infrastructure and provide your deployment’s authentication.',
  },
] as const;

function BuildFlow(): ReactNode {
  return (
    <section id="build-flow" className={styles.buildFlow} aria-labelledby="build-flow-title">
      <div className="container">
        <div className={styles.sectionHead}>
          <div>
            <span className="cdb-kicker">From schema to game</span>
            <h2 id="build-flow-title">What you write. What Conjure builds.</h2>
          </div>
          <p>Take one feature: a player donates gold to a clan. Here’s where your code ends and the generated infrastructure begins.</p>
        </div>
        <ol className={styles.buildSteps} role="list">
          {BUILD_FLOW.map((step, index) => (
            <li className={styles.buildStep} key={step.label}>
              <span className={styles.buildLabel}><span aria-hidden="true">0{index + 1}</span> {step.label}</span>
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
            <span className="cdb-kicker">What runs where</span>
            <h2 id="layer-title">The boundary matters.</h2>
          </div>
          <p>Follow the authority boundary: a local prediction is not a shared write.</p>
        </div>
        <div className={styles.layerList}>
          {LAYERS.map(layer => (
            <article id={layer.id} className={styles.layer} key={layer.id}>
              <div className={styles.layerIdentity}><span>{layer.number}</span><div><strong>{layer.layer}</strong><small>{layer.runtime}</small></div></div>
              <div className={styles.layerCopy}><h3>{layer.title}</h3><p>{layer.description}</p></div>
              <div className={styles.layerDetail}>
                <span>The boundary</span><p>{layer.boundary}</p>
                {layer.links.map(link => <Link key={link.url} to={link.url}>{link.label} <span aria-hidden="true">→</span></Link>)}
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
    require ClanMembership m (m.Clan == me.ClanId && m.Player == me.Id) else NotInClan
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
          <span className="cdb-kicker">Development evidence</span>
          <h2 id="running-demo-title">Clan donations and failure recovery.</h2>
          <p>The integration tests ran on an Orleans cluster with a PostgreSQL commit log and a MinIO snapshot store. Two nodes were used for this test setup, not as a deployment limit.</p>
          <Link to="/articles/borrow-checker-game-economies">Read the engineering breakdown →</Link>
        </div>
        <div className={styles.run}>
          <div className={styles.runHeader}><span aria-hidden="true" /> <span>What the development demo exercised</span></div>
          <dl>
            <div><dt>Clan lifecycle</dt><dd>Found and join a clan. Reject a duplicate clan name.</dd></div>
            <div><dt>Treasury</dt><dd>Accept a donation. Refuse one that exceeds the player’s gold.</dd></div>
            <div><dt>Recovery</dt><dd>In a targeted test, a host stops during a donation. The client resends the same operation; the server returns <code>Duplicate</code> without applying it again.</dd></div>
          </dl>
          <p className={styles.runNote}>These tests cover behavior, not production capacity.</p>
        </div>
        <div className={styles.trace}>
          <div>
            <span className="cdb-kicker">From rule to recovery</span>
            <h3>Two balance changes. One operation.</h3>
            <p>This command is from the compiler’s clan test corpus. The game specifies who pays, who receives the gold, and when the command must refuse.</p>
            <CodeBlock language="conjure" title="SchemaDSL · DonateToClan">{DONATE_TO_CLAN}</CodeBlock>
          </div>
          <div className={styles.traceSteps}>
            <ol>
              <li><strong>The compiler plans the transfer.</strong> Reserve gold on the player, check membership and credit the clan at its decision step, then finalize the player debit.</li>
              <li><strong>The studio integrates the command.</strong> The game calls the generated client API and hosts the Orleans backend on its own infrastructure. The runtime carries the same operation identity across retries.</li>
              <li><strong>The integration test checks recovery.</strong> After a host stops, the same request is sent again. The result is <code>Duplicate</code>; the transfer is not applied twice. This is a summary of the test, not a live log.</li>
            </ol>
            <Link to="/demos#gameplay-example">Try the separate browser illustration of offline play →</Link>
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
          <div><span className="cdb-kicker">Evaluate Conjure</span><h2 id="scope-title">Conjure is infrastructure, not a plugin.</h2></div>
          <p>Conjure is in development. Use the walkthroughs to inspect the design today, and leave your email to get the recorded tech demo when it ships. Pilots come after that.</p>
        </div>
        <dl className={styles.scopeList}>
          <div>
            <dt>What to explore now</dt>
            <dd>Try the <Link to="/demos#gameplay-example">browser walkthrough</Link> for offline rewards with a saved clan bonus, or read the <Link to="/docs/getting-started">.NET client example</Link>. The guide starts on the client; it isn’t a full client-plus-server setup.</dd>
          </div>
          <div>
            <dt>What a pilot is</dt>
            <dd>Conjure carries your game’s data, rules and server, so adopting it is a decision for a whole game, not for one feature. The best fit is a project starting from scratch, or a game that has no metagame yet or only a minimal one. <Link to="/#tech-demo">Pilots start after the tech demo: get it when it ships →</Link> Authentication is supplied by the studio; a turnkey auth or payments integration is not included. LiveOps, admin tools and analytics are outside the current focus.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default function Platform(): ReactNode {
  const anchors = useBrokenLinks();
  for (const id of ['build-flow', 'client', 'sync', 'server', 'running-demo', 'scope']) anchors.collectAnchor(id);
  return (
    <Layout title="Platform | Client, sync and server" description="What runs on the device, what the Orleans server verifies, and what Conjure has exercised in development.">
      <main>
        <header className={styles.hero}>
          <div className={`container ${styles.heroGrid}`}>
            <div>
              <span className="cdb-kicker">Conjure / Platform</span>
              <h1>From a game rule to a running backend.</h1>
              <p>Trace what Conjure generates from the schema, what the client can do offline, and which actions need the server.</p>
              <div className={styles.actions}>
                <Link className="button button--primary button--lg" to="#build-flow">See what you build</Link>
                <Link className="button button--secondary button--lg" to="#running-demo">Inspect the recovery test</Link>
              </div>
              <div className={styles.heroStatus}><span /> In development · Unity is the primary target</div>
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
