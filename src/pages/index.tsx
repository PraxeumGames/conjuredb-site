import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import LinkedInContact from '@site/src/components/LinkedInContact';
import TangleToSchema from '@site/src/components/TangleToSchema';
import styles from './index.module.css';

function Hero(): ReactNode {
  return (
    <header className={styles.hero}>
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className={`container ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>Game infrastructure for small studios</span>
          <h1 className={styles.title}>
            Build the game. <span>Don’t write its rules twice.</span>
          </h1>
          <p className={styles.lead}>
            A player earns gold offline. When they reconnect, the server has to verify the reward
            without granting it again. With Conjure, you write the rule once. It generates .NET
            client code and a self-hosted game backend that can verify the same action.
          </p>
          <div className={styles.actions}>
            <Link className="button button--primary button--lg" to="/platform#build-flow">How does it work?</Link>
            <LinkedInContact className={styles.pilotLink} />
          </div>
          <p className={styles.note}>In late-stage development · Open to pilot conversations</p>
        </div>
        <div className={styles.heroVisual}>
          <TangleToSchema />
        </div>
      </div>
    </header>
  );
}

const GOLD_FLOW = [
  {
    key: 'offline',
    title: 'Earn gold offline',
    description: 'The client runs the reward rule and records the action. The player can keep playing.',
  },
  {
    key: 'sync',
    title: 'Confirm it on reconnect',
    description: 'The server runs the same rule to verify the reward. The player doesn’t get paid twice.',
  },
  {
    key: 'online',
    title: 'Donate to the clan',
    description: 'Now online, the player can transfer gold to the clan. The server coordinates both balances and recognizes a retried request.',
  },
] as const;

function StudioCase(): ReactNode {
  const outpost = useBaseUrl('/img/clan-demo-outpost.svg');
  const keep = useBaseUrl('/img/clan-demo-keep.svg');
  return (
    <section className={styles.story} id="why-conjure" aria-labelledby="why-conjure-title">
      <div className={`container ${styles.storyInner}`}>
        <header className={styles.storyIntro}>
          <div>
            <span className="cdb-kicker">Why Conjure</span>
            <h2 id="why-conjure-title">A small studio shouldn’t have to make a smaller game.</h2>
          </div>
          <p>
            A clan donation looks like a button. Behind it are two balances, a connection that can drop,
            and a request that can arrive twice. Studios keep rebuilding this machinery for features
            players expect to just work.
          </p>
        </header>
        <div className={styles.caseSpread}>
          <figure className={styles.caseArt} aria-labelledby="gold-journey">
            <div className={styles.caseViews} aria-hidden="true">
              <div><img src={outpost} alt="" width={640} height={300} /><span>Ashwood Outpost</span></div>
              <div><img src={keep} alt="" width={640} height={300} /><span>Ironwood Keep</span></div>
            </div>
            <div className={styles.caseRoute} aria-hidden="true">
              <span className={styles.routeCoin}><svg viewBox="0 0 24 24" fill="none"><path d="m12 4 6.5 8-6.5 8-6.5-8Z" stroke="currentColor"/><path d="M12 7v10" stroke="currentColor" opacity=".65"/></svg></span>
            </div>
            <figcaption className={styles.caseCaption}>
              <span>One player’s journey</span>
              <h3 id="gold-journey">From battle reward to clan treasury.</h3>
            </figcaption>
          </figure>
          <div className={styles.caseStory}>
            <ol className={styles.goldFlow} role="list">
              {GOLD_FLOW.map(stage => (
                <li key={stage.key} className={styles.goldStage} data-stage={stage.key}>
                  <span className={styles.stageDot} aria-hidden="true" />
                  <div><h4>{stage.title}</h4><p>{stage.description}</p></div>
                </li>
              ))}
            </ol>
            <Link className={styles.caseAction} to="/demos#gameplay-example">
              Try the walkthrough <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className={styles.evidence}>
          <div>
            <span className={styles.evidenceLabel}>Development demo</span>
            <p>See <Link to="/platform#running-demo">what the development demo tested</Link> and what it doesn’t claim.</p>
          </div>
          <Link to="/articles/borrow-checker-game-economies">Read the engineering breakdown <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}

function CommercialModel(): ReactNode {
  return (
    <section className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Planned licensing</span>
        <h2 className="cdb-h2">Your game. Your infrastructure.</h2>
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
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Game infrastructure for small studios"
      description="Conjure generates a .NET client and self-hosted Orleans backend from one game model, with offline progression and shared online state.">
      <main>
        <Hero />
        <StudioCase />
        <CommercialModel />
      </main>
    </Layout>
  );
}
