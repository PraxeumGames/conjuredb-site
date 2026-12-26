import {useEffect, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {CodeWindow, PLAN_TABS} from '@site/src/components/CodeWindow';
import {Pipeline as BuildPipeline} from '@site/src/components/Pipeline';
import MechanismChain from '@site/src/components/MechanismChain';
import TwoPlaces from '@site/src/components/TwoPlaces';
import IvmExplainer from '@site/src/components/IvmExplainer';
import DeclarativeVsImperative from '@site/src/components/DeclarativeVsImperative';
import styles from './marketing.module.css';

function Header(): ReactNode {
  return (
    <header className={`${styles.pageHead} ${styles.engineeringHead}`}>
      <div className="container">
        <span className="cdb-kicker">Engineering · Under the hood</span>
        <h1 className={styles.pageTitle}>How Conjure works under the hood.</h1>
        <p className={styles.pageLead}>
          The ahead-of-time compiler is one tool inside the Conjure AOT Game-State Engine. This
          deep dive covers how a game model becomes plain IL2CPP-safe C#, how the cost-based
          optimizer picks query plans, and how incremental view maintenance keeps UI views current.
          For the studio-level overview, see <Link to="/platform">Platform</Link> or{' '}
          <Link to="/demos">Demos</Link>.
        </p>
      </div>
    </header>
  );
}

function Declarative(): ReactNode {
  return (
    <section id="declarative" className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">Declarative, not imperative</span>
        <h2 className="cdb-h2">You say what. The compiler decides how.</h2>
        <p className="cdb-lead">
          Imperative code tells the machine the steps: loop, check, cache, invalidate, redraw.
          Declarative code states the result. The compiler chooses an execution plan using the
          declared schema, queries and indexes.
        </p>
        <DeclarativeVsImperative />
      </div>
    </section>
  );
}

function Chain(): ReactNode {
  return (
    <section className="cdb-section cdb-section--tight">
      <div className="container">
        <MechanismChain />
      </div>
    </section>
  );
}

// Anchors from the chain & incoming links: #determinism and #replay both land cleanly on the section header.
function OneCommand(): ReactNode {
  return (
    <section id="replay" className="cdb-section cdb-surface">
      <div id="determinism" className="container">
        <span className="cdb-kicker">Same code, both sides</span>
        <h2 className="cdb-h2">Same command, same result with the same inputs.</h2>
        <p className="cdb-lead">
          This example starts both runtimes from the same verified state and runs the same compiled
          BuyItem(sword) command with matching inputs.
        </p>
        <TwoPlaces />
        <p className={styles.visualCaption}>
          Matching inputs produce matching results for a deterministic command. That does not make
          the client authoritative: the server can reject an invalid journal.{' '}
          <Link to="/demos#replay">See the rejection case →</Link>
        </p>
      </div>
    </section>
  );
}

function InsideCompiler(): ReactNode {
  return (
    <section id="compiler" className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Inside the compiler</span>
        <h2 className="cdb-h2">Five stages, all at build time</h2>
        <p className="cdb-lead">
          These five stages run at build time. The compiler emits C# or a portable artifact; the
          generated code runs during play without re-parsing or planning those queries.
        </p>
        <BuildPipeline />
      </div>
    </section>
  );
}

function Optimizer(): ReactNode {
  return (
    <section className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">The optimizer</span>
        <h2 className="cdb-h2">A glass box, not a black box</h2>
        <p className="cdb-lead">
          A Cascades-style, cost-based optimizer makes the choices a senior engineer makes
          by hand — which index, which join strategy, what order, when to stop scanning,
          whether to eliminate a sort — but deterministically and exhaustively, using your
          schema, your indexes, cardinality estimates and profile data. The difference: every
          choice is inspectable. The plan is output you can read; the strategy names are real
          and finite; nothing is hidden.
        </p>
        <p className="cdb-lead" style={{marginTop: '1rem'}}>
          The optimizer can also read a profile of real sessions — including deterministic
          replays — so cardinality estimates, plan choices and buffer sizes come from how the game
          is actually played, not from guesses. The profile is governed and fail-closed: a stale,
          unapproved or schema-mismatched profile is rejected, never silently used.{' '}
          <Link to="/docs/performance/pgo">Profile-guided optimization →</Link>
        </p>
        <div style={{marginTop: '1.6rem'}}>
          <CodeWindow tabs={PLAN_TABS} />
          <p className={styles.codeCaption}>
            Ask for the plan and read what it picked — an index walk, bounded, no sort, no allocations.
          </p>
        </div>
      </div>
    </section>
  );
}

function Ivm(): ReactNode {
  return (
    <section id="ivm" className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Reactive data</span>
        <h2 className="cdb-h2">Not an event bus. A maintained result.</h2>
        <p className="cdb-lead">
          Rebuilding every frame pays for the whole table even when nothing changed. Rx moves
          events and every subscriber re-runs its query. Incremental view maintenance moves the
          change itself through the query&apos;s own operators and keeps the result as a table.
          Same event, three mechanisms — step through it.
        </p>
        <IvmExplainer />
        <p className={styles.visualCaption}>
          IVM is not a subscription trick. The compiler lowers the query into maintainers — filter,
          join arrangements, grouped accumulators, bounded Top-K state — and each commit pushes only
          the delta through them. The result is a table: consistent once per commit, proportional in
          cost to the change, and indexable like any other table. A reactive query is how a UI view
          subscribes to that view model. A shape the maintainers cannot keep does not compile.
        </p>
        <p className="cdb-lead" style={{marginTop: '1rem'}}>
          And it is honest about its limits: a query shape it cannot maintain incrementally
          is <strong>rejected at compile time</strong>, never silently degraded to a hidden
          full rescan.
        </p>
      </div>
    </section>
  );
}

const LIMITS: {title: string; body: string}[] = [
  {
    title: 'Queries nobody declared',
    body: "The core workflow defines and compiles game rules at build time. LiveOps and post-release authoring are outside the current product focus.",
  },
  {
    title: 'Many writers on one state',
    body: 'Each piece of state has one owner and one writer. A clan’s treasury and a player’s purse have separate owners; supported changes across them require server coordination.',
  },
  {
    title: 'Rendering and feel',
    body: 'Conjure handles game rules and state. Your game engine still handles rendering, sound and input.',
  },
  {
    title: 'A schema to maintain',
    body: 'There is a schema and a build step. For a prototype you will delete in two weeks, a dictionary is still the right answer.',
  },
];

function Limits(): ReactNode {
  return (
    <section id="closed-world" className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Honest limits</span>
        <h2 className="cdb-h2">What the closed world rules out</h2>
        <div className={`cdb-grid ${styles.grid2}`}>
          {LIMITS.map((l) => (
            <div className="cdb-card" key={l.title}>
              <h3>{l.title}</h3>
              <p>{l.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NoMagic(): ReactNode {
  return (
    <section className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">No magic</span>
        <h2 className="cdb-h2">If you don't trust it, read it</h2>
        <p className="cdb-lead">
          The generated code is plain source you can open. There is no reflection, no
          runtime code generation, nothing dynamic on the query path — which is exactly why it
          survives IL2CPP and a tight mobile frame. Conjure earns trust by removing mystery,
          not by asserting quality.
        </p>
        <div className={styles.ctaRow} style={{marginTop: '1.6rem'}}>
          <Link className="button button--primary button--lg" to="/demos">
            Try the interactive demos
          </Link>
          <Link className="button button--secondary button--lg" to="/platform">
            Platform overview
          </Link>
          <Link className="button button--secondary button--lg" to="/docs/getting-started">
            Read the docs
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HowItWorks(): ReactNode {
  // Section anchors the mechanism chain (and other pages) link to.
  const brokenLinks = useBrokenLinks();
  ['declarative', 'closed-world', 'compiler', 'determinism', 'replay', 'ivm'].forEach((id) => brokenLinks.collectAnchor(id));
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const raf = window.requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({behavior: 'auto', block: 'start'});
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);
  return (
    <Layout
      title="Under the hood | AOT Game-State Engine"
      description="How the build tools inside Conjure's AOT Game-State Engine generate IL2CPP-safe C#, inspectable query plans, incremental view maintenance, and deterministic commands.">
      <Header />
      <main>
        <Chain />
        <Declarative />
        <InsideCompiler />
        <Optimizer />
        <Ivm />
        <OneCommand />
        <Limits />
        <NoMagic />
      </main>
    </Layout>
  );
}
