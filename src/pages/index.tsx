import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {FOUNDER_LINKEDIN} from '@site/src/components/LinkedInContact';
import TangleToSchema from '@site/src/components/TangleToSchema';
import styles from './index.module.css';

function Hero(): ReactNode {
  return (
    <header className={styles.hero}>
      <img className={styles.heroArt} src={useBaseUrl('/img/cinderwood-reach.webp')} alt="" fetchPriority="high" />
      <div className={`container ${styles.heroInner}`}>
        <span className={styles.eyebrow}>Game infrastructure for small and mid-size studios</span>
        <h1 className={styles.title}>One set of game rules.<br /><span>Client and server.</span></h1>
        <p className={styles.lead}>Shops, passes, clans: today each rule is written for the client, again for the server, then kept in step.
          With Conjure your team writes it once and gets Unity client code and a game server you host yourself.</p>
        <div className={styles.heroCtas}>
          <Link className="button button--primary button--lg" to="#tech-demo">Get the tech demo when it ships</Link>
          <Link className="button button--secondary button--lg" to="#one-schema">See how it works ↓</Link>
        </div>
        <p className={styles.note}>In development · Tech demo in preparation</p>
      </div>
      <span className={styles.artCredit}>Ashen Paths · Cinderwood Reach</span>
    </header>
  );
}

function Problem(): ReactNode {
  useBrokenLinks().collectAnchor('one-schema');
  return (
    <section className="cdb-section" id="one-schema" aria-labelledby="problem-title">
      <div className="container">
        <span className="cdb-kicker">The problem</span>
        <h2 className="cdb-h2" id="problem-title">Every game rule gets written twice</h2>
        <p className="cdb-lead">The client needs the rule to feel instant and to work offline. The server needs it to stop cheats. Two programs have to agree on one rule, and every place they differ is a bug or an exploit.</p>
        <TangleToSchema />
        <p className={styles.sectionLink}><Link to="/how-it-works">How the compiler does it →</Link></p>
      </div>
    </section>
  );
}

// Each card names something a studio builds by hand today and links to where the site shows it.
const REPLACES = [
  {title: 'The second copy of each rule', text: 'One schema compiles to Unity client code and to the server. There is no second implementation to keep in step.', to: '/how-it-works', more: 'How the compiler works'},
  {title: 'Offline mode', text: 'The client keeps playing from a local journal. On reconnect the server replays the journal with the same rules.', to: '/demos#replay', more: 'See the replay'},
  {title: 'Cheat checks for each feature', text: 'A forged or altered action does not survive the server’s replay. It is rejected and the reward is not granted.', to: '/platform#sync', more: 'What the server verifies'},
  {title: 'Retry and crash handling', text: 'A request that arrives twice, or a host that stops in the middle of a transfer, still moves the currency once.', to: '/platform#running-demo', more: 'See the recovery test'},
  {title: 'Transfer bugs between players', text: 'The compiler refuses to build a transfer that could lose or duplicate currency.', to: '/articles/borrow-checker-game-economies', more: 'Read the breakdown'},
  {title: 'Screen refresh code', text: 'Screens bind to queries. When a balance changes, the rows that depend on it update by themselves.', to: '/demos#companions', more: 'Try it'},
];

const ALSO_COVERED: {title: string; text: string; to?: string}[] = [
  {title: 'Save migrations', text: 'When a table changes between releases, old saves still load, or the load stops until you declare the migration.', to: '/docs/schema/schema-migration'},
  {title: 'Saves on the device', text: 'Snapshots, a write-ahead journal and optional encryption.', to: '/docs/engine/persistence'},
  {title: 'State shared between players', text: 'Clans, a treasury, a limited stock. One command can change several players.', to: '/platform'},
  {title: 'Server time', text: 'Cooldowns, daily resets and season windows check the server clock, not the device clock.'},
  {title: 'Server storage', text: 'Player state is kept in Postgres, with snapshots in object storage.'},
  {title: 'Support commands', text: 'Grants and corrections are schema commands limited by role.'},
  {title: 'Player data deletion', text: 'The server erases a player on request and destroys their keys.'},
  {title: 'Fast queries on both sides', text: 'Declared queries compile to C# at build time and use the indexes you declare. The server runs the same compiled queries and commands as the client.', to: '/data-layer'},
  {title: 'Editor support', text: 'Completion, go to definition, rename and formatting for schema files in VS Code.', to: '/docs/schema/schema-tooling'},
];

function Replaces(): ReactNode {
  return (
    <section className="cdb-section cdb-surface" aria-labelledby="replaces-title">
      <div className="container">
        <span className="cdb-kicker">What it replaces</span>
        <h2 className="cdb-h2" id="replaces-title">What your team stops building</h2>
        <div className="cdb-grid">
          {REPLACES.map(item => (
            <Link key={item.title} className={`cdb-card cdb-card--link ${styles.replaceCard}`} to={item.to}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className={styles.replaceMore}>{item.more} →</span>
            </Link>
          ))}
        </div>
        <h3 className={styles.alsoTitle}>Also covered</h3>
        <ul className={styles.alsoList}>
          {ALSO_COVERED.map(item => (
            <li key={item.title}>
              {item.to ? <Link to={item.to}>{item.title}</Link> : <strong>{item.title}</strong>}
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Fit(): ReactNode {
  return (
    <section className="cdb-section cdb-surface" aria-labelledby="fit-title">
      <div className="container">
        <span className="cdb-kicker">Fit</span>
        <h2 className="cdb-h2" id="fit-title">Is it for your game?</h2>
        <div className={styles.fit}>
          <div>
            <h3>A good fit</h3>
            <ul>
              <li>A Unity game with a metagame: progression, shops, passes, clans.</li>
              <li>A new project, or a game whose metagame is still minimal.</li>
              <li>A team that wants to host its own backend on .NET.</li>
            </ul>
          </div>
          <div>
            <h3>Not included today</h3>
            <ul>
              <li>Sign-in and payment integrations: your studio supplies them.</li>
              <li>LiveOps tools, admin panels and analytics.</li>
              <li>Public access: there is no public release yet.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// Figures counted in the Ashen Paths schema on 9 December 2026; recount before changing them.
function AshenScale(): ReactNode {
  return (
    <section className="cdb-section" aria-labelledby="ashen-scale-title">
      <div className="container">
        <span className="cdb-kicker">Ashen Paths · Reference game</span>
        <h2 className="cdb-h2" id="ashen-scale-title">A whole game economy in one schema</h2>
        <p className="cdb-lead">Ashen Paths is the game we build on Conjure to find where it breaks. Purchases, rewards and upgrades are schema commands; battle simulation and UI stay in C#.</p>
        <dl className={styles.stats}>
          <div><dt>179</dt><dd>tables</dd></div>
          <div><dt>319</dt><dd>commands</dd></div>
          <div><dt>284</dt><dd>queries, 86 reactive</dd></div>
          <div><dt>28</dt><dd>schema files, about 1 MB</dd></div>
        </dl>
        <p className={styles.scaleFacts}><strong>Content:</strong> 30 heroes, 12 companions, 20 chapters with 200 stages, 80 quests, 103 shop offers, 20 events.</p>
        <p className={styles.scaleFacts}><strong>Systems:</strong> campaign, arena with ladder and defense, summoning, forge, alchemy, artifacts and runes, guild, mail, season pass and level pass, quests, shops, VIP, events.</p>
        <p className={styles.scaleNote}>Counted on 9 December 2026. Today the game runs offline on the client data layer.</p>
      </div>
    </section>
  );
}

function CommercialModel(): ReactNode {
  useBrokenLinks().collectAnchor('licensing');
  useBrokenLinks().collectAnchor('contact');
  useBrokenLinks().collectAnchor('tech-demo');
  return (
    <section className="cdb-section" id="licensing">
      <div className="container">
        <span className="cdb-kicker">Planned licensing</span>
        <h2 className="cdb-h2">How studios would pay for Conjure</h2>
        <dl className={styles.terms}>
          <div>
            <dt>One compiler license per game</dt>
            <dd>Pay from soft launch, not per concurrent player.</dd>
          </div>
          <div>
            <dt>Self-hosted by design</dt>
            <dd>Run the backend on infrastructure you choose and pay for separately. No required Conjure cloud.</dd>
          </div>
          <div>
            <dt>Source you can adapt</dt>
            <dd>While licensed, inspect and modify the runtime and server code. The compiler stays proprietary.</dd>
          </div>
        </dl>
        <div className={styles.demoSignup} id="tech-demo">
          <div>
            <h2>Get the tech demo when it ships</h2>
            <p>A recorded client-server demo is in preparation. One email when it is out.</p>
          </div>
          <div>
            {/* Plain HTML post: Buttondown may show its own confirmation or CAPTCHA page. */}
            <form className={styles.signupForm} action="https://buttondown.com/api/emails/embed-subscribe/mstislav" method="post" target="_blank">
              <input type="hidden" name="tag" value="tech-demo" />
              <input type="email" name="email" required autoComplete="email" placeholder="you@studio.com" aria-label="Email address" />
              <button type="submit" className="button button--primary button--lg">Notify me</button>
            </form>
            <p className={styles.signupNote}><Link to="/privacy">How your email is used</Link></p>
          </div>
        </div>
        <p className={styles.founder} id="contact">
          Built by Mstislav Pavlov · <a href="mailto:mstislav@conjuredb.com">mstislav@conjuredb.com</a> · <Link href={FOUNDER_LINKEDIN}>LinkedIn</Link>
        </p>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Game infrastructure for small and mid-size studios"
      description="Conjure generates a .NET client and self-hosted Orleans backend from one game model, with offline progression and shared online state.">
      <main>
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
