import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import {BenchmarkExplorer} from '@site/src/components/BenchmarkExplorer';
import {BenchVerdict} from '@site/src/components/BenchVerdict';
import {BENCH_COMPARE, BENCH_SUMMARY} from '@site/src/data/benchmarks';
import {
  INTERP_STATS,
  INTERP_REASONS,
  INTERP_SCENARIOS,
  INTERP_SUMMARY,
} from '@site/src/data/interpreter-benchmarks';
import styles from './marketing.module.css';

// The data layer page: what ConjureDB (the data engine inside Conjure) is, why
// it exists, and the scope of the client-side benchmarks.

function Header(): ReactNode {
  return (
    <header className={`${styles.pageHead} ${styles.engineeringHead}`}>
      <div className="container">
        <span className="cdb-kicker">Engineering · Client data layer</span>
        <h1 className={styles.pageTitle}>ConjureDB: the local engine inside Conjure.</h1>
        <p className={styles.pageLead}>
          Conjure is the full client-plus-server platform; <strong>ConjureDB</strong> is the
          high-speed in-memory data layer running inside the client. It handles local persistence,
          reactive UI views, and zero-allocation queries — while shared online state stays on the{' '}
          <Link to="/platform#server">authoritative Orleans server</Link>.
        </p>
        <div className={styles.ctaRow} style={{marginTop: '1.6rem'}}>
          <Link className="button button--primary button--lg" to="/docs/getting-started">
            Read the client tutorial
          </Link>
          <a className="button button--secondary button--lg" href="#benchmarks">
            See the benchmarks
          </a>
        </div>
      </div>
    </header>
  );
}

const STATS: {n: string; l: string}[] = [
  {n: '0 B', l: 'on measured allocation-free paths'},
  {n: 'O(1)', l: 'for dense-ID lookups'},
  {n: `${BENCH_COMPARE.cdbVsLinq}×`, l: 'vs hand-written LINQ over lists, 57-query workload'},
  {n: 'AOT', l: 'IL2CPP-safe, no reflection'},
];

function Stats(): ReactNode {
  return (
    <section className="cdb-section cdb-section--tight">
      <div className="container">
        <div className="cdb-stats">
          {STATS.map((s) => (
            <div className="cdb-stat" key={s.l}>
              <b>{s.n}</b>
              <span>{s.l}</span>
            </div>
          ))}
        </div>
        <p className={styles.footnote}>57-query game workload, 50 000 players, measured 31 May 2026; full methodology below.</p>
      </div>
    </section>
  );
}

type Item = {title: string; body: string; link?: {label: string; to: string}};

function Cards({items}: {items: Item[]}): ReactNode {
  return (
    <div className={`cdb-grid ${styles.grid2}`} style={{marginTop: '1.6rem'}}>
      {items.map((it) => (
        <div className="cdb-card" key={it.title}>
          <h3>{it.title}</h3>
          <p>{it.body}</p>
          {it.link && (
            <p style={{marginTop: '0.8rem'}}>
              <Link to={it.link.to}>{it.link.label}</Link>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

const WHY: Item[] = [
  {title: 'Ahead-of-time query plans', body: 'Declared queries in the compiled path become C# at build time, without a parser or planner on that runtime path.'},
  {title: 'Indexes you declare', body: 'A matching index turns a full scan into a direct lookup or a bounded range walk — chosen by the optimizer.'},
  {title: 'Allocation-lean paths', body: 'Struct storage, ref returns and pooled buffers keep query evaluation off the heap; only the result collection is materialized, so per-query GC stays low.'},
  {title: 'Deltas, not recomputes', body: 'Incremental view maintenance updates supported results from changes to their inputs, instead of re-running the whole query.', link: {label: 'How IVM works →', to: '/how-it-works#ivm'}},
];

function Speed(): ReactNode {
  return (
    <section className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Where the speed comes from</span>
        <h2 className="cdb-h2">Four structural reasons</h2>
        <Cards items={WHY} />
      </div>
    </section>
  );
}

// ---- Benchmarks -------------------------------------------------------------

type Row = {q: string; what: string; sqlite: string; dictDefault?: string; cdb: string; x: string};
// BenchmarkDotNet (.NET 8, 50,000 records, 4 warmup + 8 iterations, median shown).
// Baseline = Dictionary<int,object> with preset capacity where a matching Dictionary row exists.
// ConjureDB numbers include the June 2026 direct-commit/generated-mutation rewrite
// and current-set generated mutation slow-path split.
const VS_DICT_READS: Row[] = [
  {q: 'Search', what: 'Look up 50k items by id (dense-id index = a direct array hit)', sqlite: '753 µs', cdb: '56.0 µs', x: '13× faster'},
  {q: 'Iterate', what: 'Scan all 50k — a flat contiguous span', sqlite: '87.1 µs', cdb: '88.4 µs', x: '≈ parity'},
];

// BenchmarkDotNet SimpleCrudLongPerfCompare (.NET 8, 5,000,000 records/operations,
// 4 warmup + 8 iterations, median shown). CRUD write lane uses a longer body to avoid
// short-iteration/tiered-JIT artifacts; measured with tiered compilation/PGO disabled.
const VS_DICT_CRUD: Row[] = [
  {q: 'Add — batched', what: 'Insert 5M with bulk Add(T[]) in one transaction', sqlite: '22.5 ms', dictDefault: '33.5 ms', cdb: '28.5 ms', x: '1.3× slower'},
  {q: 'Add — explicit tx / 10 calls', what: 'Insert 5M via BeginTransaction + 10 Add calls + Commit', sqlite: '22.5 ms', dictDefault: '33.5 ms', cdb: '122 ms', x: '5.4× slower'},
  {q: 'Add — bulk API / 10 rows', what: 'Insert 5M via BeginTransaction + Add(T[10]) + Commit', sqlite: '22.5 ms', dictDefault: '33.5 ms', cdb: '60.3 ms', x: '2.7× slower'},
  {q: 'Add — direct 1 / commit', what: 'Insert 5M via the direct single-row commit API', sqlite: '22.5 ms', dictDefault: '33.5 ms', cdb: '23.8 ms', x: '≈ parity'},
  {q: 'Add — generated mutation', what: 'Insert 5M through the generated command/mutation API', sqlite: '22.5 ms', dictDefault: '33.5 ms', cdb: '27.2 ms', x: '1.2× slower'},
  {q: 'Update — direct 1 / commit', what: 'Update 5M existing rows through the direct single-row commit API', sqlite: '15.0 ms', cdb: '15.8 ms', x: '≈ parity'},
  {q: 'Update — generated mutation', what: 'Update 5M existing rows through the generated command/mutation API', sqlite: '15.0 ms', cdb: '21.8 ms', x: '1.5× slower'},
  {q: 'Upsert — update existing', what: 'Upsert 5M existing rows through the generated command/mutation API', sqlite: '14.9 ms', cdb: '22.8 ms', x: '1.5× slower'},
  {q: 'Upsert — insert miss', what: 'Upsert 5M missing rows through the generated command/mutation API', sqlite: '22.3 ms', dictDefault: '34.0 ms', cdb: '38.2 ms', x: '1.7× slower'},
  {q: 'Remove — batched', what: 'Delete 5M with bulk Remove(int[]) in one transaction', sqlite: '16.0 ms', cdb: '18.0 ms', x: '1.1× slower'},
  {q: 'Remove — explicit tx / 10 calls', what: 'Delete 5M via BeginTransaction + 10 Remove calls + Commit', sqlite: '16.0 ms', cdb: '97.8 ms', x: '6.1× slower'},
  {q: 'Remove — bulk API / 10 rows', what: 'Delete 5M via BeginTransaction + Remove(int[10]) + Commit', sqlite: '16.0 ms', cdb: '47.0 ms', x: '2.9× slower'},
  {q: 'Remove — direct 1 / commit', what: 'Delete 5M via the direct single-row commit API', sqlite: '16.0 ms', cdb: '19.8 ms', x: '1.2× slower'},
  {q: 'Remove — generated mutation', what: 'Delete 5M through the generated command/mutation API', sqlite: '16.0 ms', cdb: '19.7 ms', x: '1.2× slower'},
];

function Table({
  title,
  head,
  rows,
  baseline,
  secondaryBaseline,
  resultHeader = 'Result',
}: {
  title: string;
  head: string;
  rows: Row[];
  baseline: string;
  secondaryBaseline?: string;
  resultHeader?: string;
}): ReactNode {
  return (
    <div style={{marginTop: '2rem'}}>
      <h3 style={{marginBottom: '0.3rem'}}>{title}</h3>
      <p className="cdb-lead" style={{fontSize: 'var(--fs-md)'}}>{head}</p>
      <div className={styles.tableWrap}>
        <table className={styles.benchTable}>
          <thead>
            <tr>
              <th>Operation</th>
              <th>What it does</th>
              <th className="num">{baseline}</th>
              {secondaryBaseline ? <th className="num">{secondaryBaseline}</th> : null}
              <th className="num">ConjureDB</th>
              <th>{resultHeader}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.q}>
                <td>{r.q}</td>
                <td style={{color: 'var(--cdb-ink)', opacity: 0.82}}>{r.what}</td>
                <td className="num">{r.sqlite}</td>
                {secondaryBaseline ? <td className="num">{r.dictDefault ?? '—'}</td> : null}
                <td className="num">{r.cdb}</td>
                <td className={r.x.includes('faster') || r.x.includes('parity') ? styles.win : ''}>{r.x}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VsHandWritten(): ReactNode {
  const c = BENCH_COMPARE;
  const kept = c.cases - c.excluded;
  const compare = [
    {
      label: `Typical query time · geomean of ${kept} real-work cases`,
      linq: c.linqTime,
      cdb: c.cdbTime,
    },
    {label: 'Speedup', linq: '—', cdb: `~${c.cdbVsLinq}× faster`},
    {
      label: `Allocated · all ${c.cases} cases`,
      linq: `${c.linqTotalAlloc} total`,
      cdb: `0 B on ${c.cdbZeroAlloc} of ${c.cases}`,
    },
  ];
  return (
    <section id="benchmarks" className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">Against what you write today</span>
        <h2 className="cdb-h2">vs hand-written C#</h2>
        <p className="cdb-lead">
          The honest baseline is not a database. It is the LINQ over lists and the Dictionary you
          would otherwise write.
        </p>
        <div className={styles.compare}>
          {compare.map((k) => (
            <div className={styles.compareCell} key={k.label}>
              <span className={styles.compareLabel}>{k.label}</span>
              <dl>
                <div>
                  <dt>Hand-written LINQ</dt>
                  <dd>{k.linq}</dd>
                </div>
                <div className={styles.compareCdb}>
                  <dt>ConjureDB</dt>
                  <dd>{k.cdb}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <div className={styles.dictCard}>
          <Table
            title="vs a plain Dictionary — raw reads"
            head="Measured June 2026. 50,000 items, fair fight: the Dictionary gets preset capacity and does none of the work — no transactions, no indexes, no change tracking, no replay-safe commands. ConjureDB still wins primary-key lookups by using a dense-id index and runs level on a contiguous scan."
            rows={VS_DICT_READS}
            baseline="Dictionary"
          />
          <Table
            title="vs a plain Dictionary — CRUD writes"
            head="Measured June 2026. 5,000,000 operations, median shown. The known-size Dictionary column uses preset capacity; the default-capacity column shows the common missed-capacity case for insert-like operations where resize/rehash happens inside the measured work."
            rows={VS_DICT_CRUD}
            baseline="Dictionary known size"
            secondaryBaseline="Dictionary default"
            resultHeader="Result vs known size"
          />
        </div>
      </div>
    </section>
  );
}

// From docs/examples/arena-ecs.md, the follow-up table after "Two facts".
const ARENA: {units: string; engine: string; p50: string; cdb: boolean}[] = [
  {units: '100 k', engine: 'ConjureDB, job graphs + Burst collision', p50: '171 µs', cdb: true},
  {units: '100 k', engine: 'DOTS baseline', p50: '190 µs', cdb: false},
  {units: '1 M', engine: 'ConjureDB, job graphs + Burst collision', p50: '453 µs', cdb: true},
  {units: '1 M', engine: 'DOTS baseline', p50: '491–513 µs', cdb: false},
];

function FrameState(): ReactNode {
  return (
    <section className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Frame state</span>
        <h2 className="cdb-h2">vs a hand-written ECS and Unity Entities</h2>
        <p className="cdb-lead">
          Per-frame state measured on the Arena sample: 100 000 units, projectiles, hits, respawns,
          same RNG draw order and identical digests. Measured September 2026 on a release IL2CPP player,
          Apple M4 Max.
        </p>
        <div className={styles.tableWrap} style={{maxWidth: '46rem', margin: '1.6rem 0 0'}}>
          <table className={styles.benchTable}>
            <thead>
              <tr>
                <th>Units</th>
                <th>Engine</th>
                <th className="num">Frame p50</th>
              </tr>
            </thead>
            <tbody>
              {ARENA.map((r) => (
                <tr key={r.units + r.engine}>
                  <td className="num" style={{textAlign: 'left'}}>
                    {r.units}
                  </td>
                  <td>{r.engine}</td>
                  <td className={r.cdb ? `num ${styles.win}` : 'num'}>{r.p50}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.footnote}>
          0 B/frame in every system.{' '}
          <Link to="/docs/examples/arena-ecs">Full numbers and what they taught us →</Link>
        </p>
      </div>
    </section>
  );
}

function Verdict(): ReactNode {
  return (
    <section className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">Against an embedded SQL engine</span>
        <p className={styles.sideNote}>
          Kept for completeness: an in-memory, compiled, closed-world engine should beat a
          general-purpose SQL engine on a known workload. The interesting comparisons are the two
          above.
        </p>
        <h2 className="cdb-h2">LINQ vs SQLite vs ConjureDB</h2>
        <p className="cdb-lead">
          The same queries, the same 50,000-row data, three ways to run them: the hand-written LINQ a
          developer reaches for first, embedded SQLite, and ConjureDB. Here is how they stack up.
        </p>
        <BenchVerdict />
      </div>
    </section>
  );
}

function Families(): ReactNode {
  return (
    <section className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">The coverage</span>
        <h2 className="cdb-h2">Every query shape, measured</h2>
        <p className="cdb-lead">
          The verdict above isn't one cherry-picked query. It holds across a governed taxonomy of{' '}
          <strong>{BENCH_SUMMARY.families} query families</strong> — {BENCH_SUMMARY.caseCount}{' '}
          BenchmarkDotNet cases vs SQLite at 50,000 players, spanning filters, lookups, joins,
          aggregation, windows, semi/anti/exists, set operations, outer joins, distinct and
          sort/pagination. All <strong>{BENCH_SUMMARY.releaseCommon} production-tier cases ran
          ≥{BENCH_SUMMARY.target}×</strong>, none slower; the weakest was {BENCH_SUMMARY.weakest}×.
          Every row carries all three baselines side by side — open one for the ConjureDB, LINQ and
          SQL form and the per-engine timings. Browse by family:
        </p>
        <BenchmarkExplorer />
        <p className={styles.caveat}>
          Methodology: Measured on 31 May 2026. The engine has grown substantially since then; current
          development builds are being re-tuned, and these figures will be re-published before release.{' '}
          ConjureDB and SQLite figures are from the project's authoritative all-case
          BenchmarkDotNet proof (57 cases) vs SQLite, Release, .NET 8, 50,000-row datasets; the
          best-measured ConjureDB variant is shown per query. The LINQ baseline is measured
          separately on the identical dataset and query parameters (in-process timing). These are{' '}
          <strong>measurements of one configuration — not a guarantee</strong>. Your game is
          different: schema, hardware and generated plan all matter, so benchmark your own workload.
          Raw benchmark data ships with the source.
        </p>
      </div>
    </section>
  );
}

function NoJitRuntime(): ReactNode {
  return (
    <section className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">The other lane</span>
        <h2 className="cdb-h2">A separate no-JIT path for precompiled queries</h2>
        <p className="cdb-lead">
          The compiled path emits C# at build time. This section measures a separate runtime path:
          a <strong>portable interpreter</strong> that executes pre-verified query bytecode without
          JIT, runtime code generation or reflection. These measurements do not represent a
          post-release authoring or LiveOps workflow.
        </p>

        <div className="cdb-stats">
          {INTERP_STATS.map((s) => (
            <div className="cdb-stat" key={s.l}>
              <b>{s.n}</b>
              <span>{s.l}</span>
            </div>
          ))}
        </div>

        <Cards items={INTERP_REASONS} />

        <div style={{marginTop: '2rem'}}>
          <h3 style={{marginBottom: '0.3rem'}}>Every operator, measured against SQLite</h3>
          <p className="cdb-lead" style={{fontSize: 'var(--fs-md)'}}>
            The fair fight: SQLite is itself a bytecode interpreter, so this is interpreter vs
            interpreter. Each of the {INTERP_SUMMARY.scenarios} shapes runs the same query over the
            same {INTERP_SUMMARY.corpusShape} data, with matching indexes for each
            scenario and prepared statements — and the no-JIT lane wins all {INTERP_SUMMARY.fasterThanSqlite},
            from {INTERP_SUMMARY.speedupRange}, while keeping point lookups at 0 B and the heaviest
            current {INTERP_SUMMARY.currentCorpusScenarios}-scenario corpus case at {INTERP_SUMMARY.heaviestAlloc}.
          </p>
          <div className={styles.tableWrap}>
            <table className={styles.benchTable}>
              <thead>
                <tr>
                  <th>Query shape</th>
                  <th>What it does</th>
                  <th className="num">SQLite</th>
                  <th className="num">ConjureDB</th>
                  <th>vs SQLite</th>
                  <th className="num">Allocated</th>
                </tr>
              </thead>
              <tbody>
                {INTERP_SCENARIOS.map((r) => (
                  <tr key={r.q}>
                    <td>{r.q}</td>
                    <td style={{color: 'var(--cdb-ink)', opacity: 0.82}}>{r.what}</td>
                    <td className="num">{r.sqlite}</td>
                    <td className="num">{r.cdb}</td>
                    <td className={styles.win}>{r.x}</td>
                    <td className={r.alloc === '0 B' ? `num ${styles.win}` : 'num'}>{r.alloc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="cdb-lead" style={{marginTop: '1.6rem', fontSize: 'var(--fs-md)'}}>
          Some of the win is structural: an in-process engine on your own heap skips the
          managed↔native marshaling SQLite pays per query — which is exactly why you'd embed one on a
          client. And the compiled C# lane above is still the throughput ceiling; keep your hottest,
          build-time-known queries there. The portable lane's job is to run the queries the compiled
          lane structurally can't, on platforms a JIT can't — and to still beat SQLite doing it.
          The v1 superinstruction pass is measured separately: fused opcode hit scenarios improve
          {INTERP_SUMMARY.superinstructionHitGeomean} geomean, with the rest of the corpus flat.
        </p>
        <p className={styles.caveat}>
          Methodology: measured 2 July 2026. {INTERP_SUMMARY.host}, BenchmarkDotNet, IterationCount=8 after 4 warmups
          with BenchmarkDotNet's reported outlier filtering.
          Both engines run the same query over the same {INTERP_SUMMARY.corpusShape} data
          with a primary-key index plus matching secondary indexes for index-aware scenarios, prepared statements,
          and the full result materialized; SQLite is in-memory with fast pragmas
          (synchronous=OFF, temp_store=MEMORY). “vs SQLite” is SQLite's mean ÷ ConjureDB's mean.
          One configuration — not a guarantee. Benchmark your own workload.
        </p>
      </div>
    </section>
  );
}

const NOT_FOR: Item[] = [
  {
    title: 'Arbitrary runtime queries',
    body: 'The compiled path requires declared queries. The portable path accepts verified artifacts, not arbitrary queries typed at runtime. LiveOps and post-release authoring are outside the current product focus.',
  },
  {
    title: 'Trivially small or throwaway state',
    body: 'An options menu with three booleans or a quick game-jam prototype does not need a compiled data layer; plain C# collections are simpler.',
  },
  {
    title: 'A multi-writer server database',
    body: 'This is single-writer and client-owned — no MVCC, no row locks, no distributed transactions. It is a fast local layer, not a contention-solving backend.',
  },
  {
    title: 'A source of authority on its own',
    body: 'ConjureDB manages local data. Conjure’s server verifies eligible client actions and owns shared state.',
    link: {label: 'Platform and development evidence →', to: '/platform'},
  },
];

function NotFor(): ReactNode {
  return (
    <section className="cdb-section">
      <div className="container">
        <span className="cdb-kicker">Honest limits</span>
        <h2 className="cdb-h2">When ConjureDB is the wrong choice</h2>
        <Cards items={NOT_FOR} />
        <p className="cdb-lead" style={{marginTop: '1.6rem'}}>
          The cost is real, too: a schema to maintain, a build step, and a new way of
          thinking for your team. We think it is worth it for a growing game that wants to
          keep both its architecture and its frame budget — but you should decide with eyes
          open.
        </p>
      </div>
    </section>
  );
}

function Cta(): ReactNode {
  return (
    <section className="cdb-section cdb-surface">
      <div className="container">
        <span className="cdb-kicker">Audit the numbers</span>
        <h2 className="cdb-h2">Speed you can verify yourself</h2>
        <p className="cdb-lead">
          Every figure on this page is one configuration, measured with its method published. Your
          schema, hardware and plans differ — benchmark your own scenario before you decide.
        </p>
        <div className={styles.ctaRow} style={{marginTop: '1.6rem'}}>
          <Link className="button button--primary button--lg" to="/docs/getting-started">
            Read the client guide
          </Link>
          <Link className="button button--secondary button--lg" to="/how-it-works">
            Under the hood
          </Link>
          <Link className="button button--secondary button--lg" to="/platform">
            Platform overview
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function DataLayer(): ReactNode {
  useBrokenLinks().collectAnchor('benchmarks');
  return (
    <Layout
      title="Data layer — ConjureDB, the compiled data layer for game clients"
      description="ConjureDB is the in-memory data layer inside Conjure: declared once, compiled to plain C#, with indexed lookups and reactive views. Benchmarks against hand-written C#, Unity Entities and an embedded SQL engine, with methodology.">
      <Header />
      <main>
        <Stats />
        <Speed />
        <VsHandWritten />
        <FrameState />
        <Verdict />
        <Families />
        <NoJitRuntime />
        <NotFor />
        <Cta />
      </main>
    </Layout>
  );
}
