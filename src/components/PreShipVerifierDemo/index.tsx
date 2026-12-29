import {useState, type KeyboardEvent, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import {
  AVAILABILITY_SNIPPET,
  CHEST_AFTER_SCHEMA,
  CHEST_BEFORE_SCHEMA,
  CHEST_WITNESS_JSON,
  HAZARD_CASES,
  type HazardCase,
} from './fixtures';
import styles from './styles.module.css';

type VerifierMode = 'economy' | 'bounds' | 'liveops';

const MODES: {id: VerifierMode; num: string; label: string; sub: string}[] = [
  {id: 'economy', num: '01', label: 'ECONOMY LOOP HUNTER', sub: 'verify-economy · 3.1s'},
  {id: 'bounds', num: '02', label: 'FORMULA HAZARD PROOFS', sub: 'infer-bounds · 79/79'},
  {id: 'liveops', num: '03', label: 'PATCH IMPACT & PREVIEW', sub: 'content-diff + Preview'},
];

const PATCH_DELTAS = [0, 10, 25, 50] as const;

export default function PreShipVerifierDemo(): ReactNode {
  const [mode, setMode] = useState<VerifierMode>('economy');

  // Mode 01: Economy loop hunter
  const [chestFixed, setChestFixed] = useState(false);
  const [econScanned, setEconScanned] = useState(true);
  const [showWitnessCode, setShowWitnessCode] = useState(false);

  // Mode 02: Formula hazards
  const [hazardId, setHazardId] = useState<HazardCase['id']>('divzero');
  const [replayed, setReplayed] = useState(true);

  // Mode 03: LiveOps content-diff + speculative preview
  const [pctDelta, setPctDelta] = useState<(typeof PATCH_DELTAS)[number]>(25);
  const [walletGold, setWalletGold] = useState<number>(450);

  const baseGold = 400;
  const patchedGold = Math.round(baseGold * (1 + pctDelta / 100));
  const canAfford = walletGold >= patchedGold;
  const activeHazard = HAZARD_CASES.find(h => h.id === hazardId) ?? HAZARD_CASES[0];

  function onModeKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (idx + 1) % MODES.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + MODES.length) % MODES.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = MODES.length - 1;
    if (next !== null) {
      e.preventDefault();
      const target = MODES[next];
      setMode(target.id);
      document.getElementById(`verifier-tab-${target.id}`)?.focus();
    }
  }

  return (
    <section
      id="pre-ship-verifier"
      className={`cdb-section cdb-surface ${styles.section}`}
      aria-labelledby="verifier-demo-title">
      <div className="container">
        <header className={styles.head}>
          <div>
            <span className="cdb-kicker">06 · Pre-ship verification · Real Ashen Paths runs</span>
            <h2 id="verifier-demo-title">Catch economy exploits, formula crashes, and patch blast radius before launch.</h2>
          </div>
          <div>
            <p>
              Because the entire metagame lives in one schema, Conjure runs static and bounded
              checks across all 503 commands and 400 views — returning concrete, replayed witnesses
              instead of noisy warnings.
            </p>
            <div className={styles.headLinks}>
              <Link to="/articles/proving-a-500-command-rpg-economy">Read the full Ashen breakdown →</Link>
              <Link to="/docs/advanced/game-state-compiler">CLI &amp; schema reference →</Link>
            </div>
          </div>
        </header>

        <div className={styles.shell}>
          {/* Top 3-mode selector */}
          <div className={styles.tabRail} role="tablist" aria-label="Pre-ship verifier modes">
            {MODES.map((m, idx) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  id={`verifier-tab-${m.id}`}
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  aria-controls={`verifier-panel-${m.id}`}
                  className={selected ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn}
                  onClick={() => setMode(m.id)}
                  onKeyDown={e => onModeKeyDown(e, idx)}>
                  <span className={styles.tabNum}>{m.num}</span>
                  <span className={styles.tabText}>
                    <strong>{m.label}</strong>
                    <small>{m.sub}</small>
                  </span>
                </button>
              );
            })}
          </div>

          {/* MODE 01: ECONOMY EXPLOIT HUNTER */}
          {mode === 'economy' && (
            <div
              className={styles.panel}
              role="tabpanel"
              id="verifier-panel-economy"
              aria-labelledby="verifier-tab-economy">
              <div className={styles.split}>
                <div className={styles.leftCol}>
                  <div className={styles.colBar}>
                    <span>RULE UNDER CHECK // ProdOpenIdleHourChest</span>
                    <div className={styles.toggleRow}>
                      <button
                        type="button"
                        className={!chestFixed ? styles.chipBadActive : styles.chip}
                        aria-pressed={!chestFixed}
                        onClick={() => {
                          setChestFixed(false);
                          setEconScanned(true);
                        }}>
                        Before fix (missing debit)
                      </button>
                      <button
                        type="button"
                        className={chestFixed ? styles.chipGoodActive : styles.chip}
                        aria-pressed={chestFixed}
                        onClick={() => {
                          setChestFixed(true);
                          setEconScanned(true);
                        }}>
                        After fix (consume ticket)
                      </button>
                    </div>
                  </div>

                  <div className={styles.codeWrap}>
                    <CodeBlock
                      language="conjure"
                      title={
                        chestFixed
                          ? 'prod-f09-economy-shops-forge.conjure · fixed'
                          : 'prod-f09-economy-shops-forge.conjure · bug'
                      }>
                      {chestFixed ? CHEST_AFTER_SCHEMA : CHEST_BEFORE_SCHEMA}
                    </CodeBlock>
                  </div>

                  <div className={styles.actionRow}>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => setEconScanned(true)}>
                      Run verify-economy
                    </button>
                    <button
                      type="button"
                      className={styles.ghostBtn}
                      onClick={() => setShowWitnessCode(v => !v)}>
                      {showWitnessCode ? 'Hide witness JSON' : 'Inspect witness JSON'}
                    </button>
                  </div>
                </div>

                <div className={styles.rightCol} aria-live="polite">
                  <div className={styles.colBar}>
                    <span>VERIFIER OUTPUT // ConjureDB.Tools</span>
                    <span className={!chestFixed && econScanned ? styles.badgeBad : styles.badgeGood}>
                      {!chestFixed
                        ? 'EXIT 3 · COUNTEREXAMPLE FOUND (3.10s)'
                        : 'EXIT 0 · 0 EXPLOITS FOUND (3.27s)'}
                    </span>
                  </div>

                  {!chestFixed ? (
                    <div className={styles.resultBody}>
                      <div className={styles.findingCardBad}>
                        <div className={styles.findingHead}>
                          <strong>ArbitrageLoop + DoubleGrantOrReplay</strong>
                          <span>ECON_ARB_ProdOpenIdleHourChest</span>
                        </div>
                        <p>
                          Calling <code>ProdOpenIdleHourChest(chestKind: 1, hours: 1)</code> twice
                          creates a strict positive gold cycle with zero resource cost.
                        </p>
                      </div>

                      <ol className={styles.stepTrace}>
                        <li>
                          <span className={styles.stepIdx}>STEP 01</span>
                          <div>
                            <strong>ProdOpenIdleHourChest(1, 1)</strong>
                            <small>Gold: 0 → 600 (+600) · Ticket balance unchanged</small>
                          </div>
                        </li>
                        <li>
                          <span className={styles.stepIdx}>STEP 02</span>
                          <div>
                            <strong>ProdOpenIdleHourChest(1, 1)</strong>
                            <small>Gold: 600 → 1,200 (+600) · Net cycle delta: +600 Gold</small>
                          </div>
                        </li>
                      </ol>

                      <div className={styles.replayLine}>
                        <span>replay-economy on witness:</span>
                        <strong className={styles.txtBad}>exit 0 · reproduced = true (Gold: 1,200)</strong>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.resultBody}>
                      <div className={styles.findingCardGood}>
                        <div className={styles.findingHead}>
                          <strong>Pre-fix exploit no longer reproduces</strong>
                          <span>BoundReached · 0 counterexamples</span>
                        </div>
                        <p>
                          The verifier consumes 1 chest entitlement token on step 1, leaving
                          <code>Balance = 0</code>. Replaying the old attack stops immediately on
                          step 2 — and the solver honestly reports <code>BoundReached</code> rather
                          than over-claiming when <code>hours * 600L</code> is parametric.
                        </p>
                      </div>

                      <ol className={styles.stepTrace}>
                        <li>
                          <span className={styles.stepIdx}>STEP 01</span>
                          <div>
                            <strong>ProdOpenIdleHourChest(1, 1)</strong>
                            <small>Gold: 0 → 600 · Entitlement ticket: 1 → 0</small>
                          </div>
                        </li>
                        <li className={styles.stepBlocked}>
                          <span className={styles.stepIdx}>STEP 02</span>
                          <div>
                            <strong>Refused: ProdInsufficientCurrency</strong>
                            <small>Iteration 1 delta does not dominate under StrictPareto</small>
                          </div>
                        </li>
                      </ol>

                      <div className={styles.replayLine}>
                        <span>replay-economy with pre-fix witness:</span>
                        <strong className={styles.txtGood}>exit 4 · reproduced = false</strong>
                      </div>
                    </div>
                  )}

                  {showWitnessCode && (
                    <div className={styles.jsonBox}>
                      <CodeBlock language="json" title="idle-chest-before-witness.json">
                        {CHEST_WITNESS_JSON}
                      </CodeBlock>
                    </div>
                  )}

                  <p className={styles.footNote}>
                    Economy rules live in top-level <code>economy</code> blocks: 0 bytes added to
                    the generated client build or distribution manifest.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* MODE 02: FORMULA HAZARD PROOFS */}
          {mode === 'bounds' && (
            <div
              className={styles.panel}
              role="tabpanel"
              id="verifier-panel-bounds"
              aria-labelledby="verifier-tab-bounds">
              <div className={styles.split}>
                <div className={styles.leftCol}>
                  <div className={styles.colBar}>
                    <span>ASHEN PRODUCTION RUN // 509 SITES ANALYZED</span>
                    <span className={styles.badgeGood}>79 / 79 WITNESSES REPLAYED</span>
                  </div>

                  <div className={styles.statStrip}>
                    <div>
                      <strong>164</strong>
                      <span>Safe bounds (31 tight +1)</span>
                    </div>
                    <div>
                      <strong className={styles.txtBad}>48</strong>
                      <span>Real bugs found</span>
                    </div>
                    <div>
                      <strong>100%</strong>
                      <span>Exact-replay verified</span>
                    </div>
                  </div>

                  <div className={styles.caseList} role="group" aria-label="Choose real Ashen hazard case">
                    {HAZARD_CASES.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        className={
                          item.id === activeHazard.id ? styles.caseBtnActive : styles.caseBtn
                        }
                        aria-pressed={item.id === activeHazard.id}
                        onClick={() => {
                          setHazardId(item.id);
                          setReplayed(true);
                        }}>
                        <span
                          className={
                            item.outcome === 'RealViolationWitness'
                              ? styles.miniTagBad
                              : styles.miniTagGold
                          }>
                          {item.badge}
                        </span>
                        <strong>{item.symbol}</strong>
                        <small>{item.file}</small>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.rightCol} aria-live="polite">
                  <div className={styles.colBar}>
                    <span>EXACT ARITHMETIC REPLAY // {activeHazard.hazard}</span>
                    <span className={styles.badgeBad}>verifiedByExactReplay = true</span>
                  </div>

                  <div className={styles.resultBody}>
                    <div className={styles.formulaBox}>
                      <small>EXPRESSION IN {activeHazard.file}</small>
                      <code>{activeHazard.formula}</code>
                    </div>

                    <div className={styles.inputRow}>
                      {activeHazard.inputs.map(inp => (
                        <div key={inp.name} className={styles.inputPill}>
                          <span>{inp.name} =</span>
                          <strong>{inp.value}</strong>
                        </div>
                      ))}
                    </div>

                    {replayed && (
                      <ol className={styles.stepTrace}>
                        {activeHazard.trace.map((t, i) => (
                          <li key={t.step} className={t.fault ? styles.stepFault : undefined}>
                            <span className={styles.stepIdx}>0{i + 1}</span>
                            <div>
                              <strong>{t.step}</strong>
                              <small>
                                {t.carrier} → <code>{t.value}</code>
                              </small>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}

                    <p className={styles.takeaway}>{activeHazard.takeaway}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 03: LIVEOPS PATCH IMPACT & SPECULATIVE PREVIEW */}
          {mode === 'liveops' && (
            <div
              className={styles.panel}
              role="tabpanel"
              id="verifier-panel-liveops"
              aria-labelledby="verifier-tab-liveops">
              <div className={styles.split}>
                <div className={styles.leftCol}>
                  <div className={styles.colBar}>
                    <span>LIVEOPS BALANCE PATCH // PetUpgradeConfigRow.Gold</span>
                    <span className={styles.badgeGood}>HotReloadSafe</span>
                  </div>

                  <div className={styles.patchControls}>
                    <div>
                      <span className={styles.ctrlLabel}>1. Adjust Gold cost on Level 1 upgrade</span>
                      <div className={styles.toggleRow}>
                        {PATCH_DELTAS.map(delta => (
                          <button
                            key={delta}
                            type="button"
                            className={pctDelta === delta ? styles.chipGoodActive : styles.chip}
                            aria-pressed={pctDelta === delta}
                            onClick={() => setPctDelta(delta)}>
                            {delta === 0 ? 'Baseline (400g)' : `+${delta}% (${Math.round(baseGold * (1 + delta / 100))}g)`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={styles.ctrlLabel}>2. Player wallet for speculative Preview</span>
                      <div className={styles.toggleRow}>
                        <button
                          type="button"
                          className={walletGold === 450 ? styles.chipGoodActive : styles.chip}
                          aria-pressed={walletGold === 450}
                          onClick={() => setWalletGold(450)}>
                          450 gold (borderline)
                        </button>
                        <button
                          type="button"
                          className={walletGold === 700 ? styles.chipGoodActive : styles.chip}
                          aria-pressed={walletGold === 700}
                          onClick={() => setWalletGold(700)}>
                          700 gold (funded)
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={styles.codeWrap}>
                    <CodeBlock language="conjure" title="Single source of truth for UI availability">
                      {AVAILABILITY_SNIPPET}
                    </CodeBlock>
                  </div>
                </div>

                <div className={styles.rightCol} aria-live="polite">
                  <div className={styles.colBar}>
                    <span>CONTENT-DIFF &amp; PREVIEW REPORT</span>
                    <span className={styles.badgeServer}>0 LIVE DB WRITES</span>
                  </div>

                  <div className={styles.resultBody}>
                    <dl className={styles.diffGrid}>
                      <div>
                        <dt>Publish verdict</dt>
                        <dd>
                          <strong>HotReloadSafe</strong> · ClientRefetchRequired
                        </dd>
                      </div>
                      <div>
                        <dt>Exact cell delta</dt>
                        <dd>
                          1 table (<code>PetUpgradeConfigRow</code>) · 1 row ·{' '}
                          <code>Gold: {baseGold} → {patchedGold}</code>
                        </dd>
                      </div>
                      <div>
                        <dt>Blast radius (impact closure)</dt>
                        <dd>
                          Command <code>UpgradePetIntent</code> · View <code>PetBondDetail</code>
                        </dd>
                      </div>
                    </dl>

                    <div className={canAfford ? styles.findingCardGood : styles.findingCardBad}>
                      <div className={styles.findingHead}>
                        <strong>
                          Preview(UpgradePetIntent) → {canAfford ? 'Accepted' : 'Refused'}
                        </strong>
                        <span>{canAfford ? '2 row diffs · 0 live mutation' : 'InsufficientGold · 0 diffs'}</span>
                      </div>
                      <p>
                        {canAfford ? (
                          <>
                            Wallet <code>{walletGold}g → {walletGold - patchedGold}g</code>,{' '}
                            <code>PetRow.Level: 1 → 2</code>. UI button reads{' '}
                            <code>availability UpgradePetIntent</code> and stays enabled.
                          </>
                        ) : (
                          <>
                            Wallet has <code>{walletGold}g</code>, patched cost is{' '}
                            <code>{patchedGold}g</code>. UI button auto-disables with typed cause{' '}
                            <code>InsufficientGold</code> — no duplicated UI guard to drift.
                          </>
                        )}
                      </p>
                    </div>

                    <p className={styles.footNote}>
                      In Ashen, <strong>65 of 386 UI views (16.8%)</strong> duplicated command
                      affordability checks by hand. <code>availability</code> + <code>Preview</code>{' '}
                      replace that whole layer with the compiled command rule.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
