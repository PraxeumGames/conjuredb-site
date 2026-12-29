import {useState, type KeyboardEvent, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import {CUMULATIVE_SCHEMA_LINES, TOUR_STEPS} from './steps';
import styles from './styles.module.css';

export default function GameTour(): ReactNode {
  const [stepIndex, setStepIndex] = useState(0);
  const [showFullSchema, setShowFullSchema] = useState(false);

  const [ticketDebitOn, setTicketDebitOn] = useState(false);
  const [previewGold, setPreviewGold] = useState<number>(600);
  const [patchPct, setPatchPct] = useState<0 | 25 | 50>(25);

  const step = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  function go(next: number) {
    setStepIndex(Math.max(0, Math.min(TOUR_STEPS.length - 1, next)));
    setShowFullSchema(false);
  }

  function onRailKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (idx + 1) % TOUR_STEPS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TOUR_STEPS.length) % TOUR_STEPS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TOUR_STEPS.length - 1;
    if (next !== null) {
      e.preventDefault();
      go(next);
      document.getElementById(`tour-step-btn-${TOUR_STEPS[next].id}`)?.focus();
    }
  }

  const displayedCode =
    step.interactive === 'chest-bug' && !ticketDebitOn
      ? step.code.replace(
          '    update ChestTicket { Balance -= 1L }\n',
          '    // (missing!) update ChestTicket { Balance -= 1L }\n',
        )
      : step.code;

  const patchedCost = Math.round(400 * (1 + patchPct / 100));

  return (
    <div className={styles.wrap}>
      {/* Slim single-row stepper */}
      <nav className={styles.rail} role="tablist" aria-label="Walkthrough steps">
        {TOUR_STEPS.map((s, idx) => {
          const active = idx === stepIndex;
          const done = idx < stepIndex;
          return (
            <button
              key={s.id}
              id={`tour-step-btn-${s.id}`}
              type="button"
              role="tab"
              tabIndex={active ? 0 : -1}
              aria-selected={active}
              aria-controls={`tour-panel-${s.id}`}
              className={active ? styles.pillActive : done ? styles.pillDone : styles.pill}
              onClick={() => go(idx)}
              onKeyDown={e => onRailKeyDown(e, idx)}>
              <span>{s.num}</span>
              <em>{s.shortTitle}</em>
            </button>
          );
        })}
      </nav>

      {/* Main focused lesson card */}
      <article
        className={styles.card}
        role="tabpanel"
        id={`tour-panel-${step.id}`}
        aria-labelledby={`tour-step-btn-${step.id}`}>
        <div className={styles.cardHead}>
          <div>
            <span className={styles.stepLabel}>
              STEP {step.num} OF 0{TOUR_STEPS.length}
            </span>
            <h2>{step.title}</h2>
          </div>
          <div className={styles.navGroup}>
            <button
              type="button"
              className={styles.btn}
              disabled={isFirst}
              onClick={() => go(stepIndex - 1)}>
              ← Prev
            </button>
            <button
              type="button"
              className={styles.btnPrimary}
              disabled={isLast}
              onClick={() => go(stepIndex + 1)}>
              Next →
            </button>
          </div>
        </div>

        <div className={styles.split}>
          {/* Left: Clean schema code */}
          <div className={styles.codePane}>
            <div className={styles.paneHead}>
              <span>{showFullSchema ? 'mini-rpg.conjure (complete 3-feature MVP)' : step.filename}</span>
              <button
                type="button"
                className={styles.toggleBtn}
                aria-pressed={showFullSchema}
                onClick={() => setShowFullSchema(v => !v)}>
                {showFullSchema ? 'Step only' : 'Full ~95-line RPG'}
              </button>
            </div>
            <div className={styles.codeWrap}>
              {showFullSchema ? (
                <CodeBlock language="conjure" showLineNumbers>
                  {CUMULATIVE_SCHEMA_LINES}
                </CodeBlock>
              ) : (
                <CodeBlock
                  language={step.id === 'liveops-budgets' ? 'bash' : 'conjure'}
                  showLineNumbers
                  metastring={step.highlightLines ? `{${step.highlightLines}}` : undefined}>
                  {displayedCode}
                </CodeBlock>
              )}
            </div>
          </div>

          {/* Right: Crisp takeaway + short proofs / interactive check */}
          <div className={styles.infoPane} aria-live="polite">
            <p className={styles.lead}>{step.lead}</p>

            {step.interactive === 'chest-bug' && (
              <div className={styles.sim}>
                <div className={styles.simTop}>
                  <strong>verify-economy</strong>
                  <button
                    type="button"
                    className={ticketDebitOn ? styles.chipGood : styles.chipBad}
                    onClick={() => setTicketDebitOn(v => !v)}>
                    {ticketDebitOn ? 'Remove debit line' : 'Add debit fix'}
                  </button>
                </div>
                <p className={ticketDebitOn ? styles.simGood : styles.simBad}>
                  {ticketDebitOn
                    ? 'PASS · Step 1 spends ticket (1 → 0). Old 2-step attack blocked on step 2 (NoTicket).'
                    : 'FAIL (3.1s) · Infinite gold loop: OpenIdleChest(1) twice → 0 → 600 → 1,200 Gold at zero cost.'}
                </p>
              </div>
            )}

            {step.interactive === 'gear-preview' && (
              <div className={styles.sim}>
                <div className={styles.simTop}>
                  <strong>Live Preview (0 DB writes)</strong>
                  <div className={styles.chipRow}>
                    <button
                      type="button"
                      className={previewGold === 600 ? styles.chipGood : styles.chip}
                      onClick={() => setPreviewGold(600)}>
                      600g
                    </button>
                    <button
                      type="button"
                      className={previewGold === 200 ? styles.chipBad : styles.chip}
                      onClick={() => setPreviewGold(200)}>
                      200g
                    </button>
                  </div>
                </div>
                <p className={previewGold >= 400 ? styles.simGood : styles.simBad}>
                  {previewGold >= 400
                    ? 'Accepted · Level 1 → 2, Gold 600 → 200. CanUpgrade = true.'
                    : 'Refused (InsufficientGold) · 0 row changes. CanUpgrade = false.'}
                </p>
              </div>
            )}

            {step.interactive === 'patch-diff' && (
              <div className={styles.sim}>
                <div className={styles.simTop}>
                  <strong>LiveOps GoldCost patch</strong>
                  <div className={styles.chipRow}>
                    {([0, 25, 50] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        className={patchPct === p ? styles.chipGood : styles.chip}
                        onClick={() => setPatchPct(p)}>
                        {p === 0 ? 'Base' : `+${p}%`}
                      </button>
                    ))}
                  </div>
                </div>
                <p className={styles.simGood}>
                  HotReloadSafe · 1 cell changed (400 → {patchedCost}g) · Impacts{' '}
                  <code>UpgradeGear</code> &amp; <code>GearUpgradeCard</code>.
                </p>
              </div>
            )}

            <ul className={styles.points}>
              {step.points.map(pt => (
                <li
                  key={pt.label}
                  className={
                    pt.tone === 'wire'
                      ? styles.ptWire
                      : pt.tone === 'server'
                        ? styles.ptServer
                        : styles.ptGold
                  }>
                  <strong>{pt.label}</strong>
                  <span>{pt.text}</span>
                </li>
              ))}
            </ul>

            {isLast && (
              <div className={styles.endCtas}>
                <Link className="button button--primary" to="/demos#pre-ship-verifier">
                  Try interactive demos →
                </Link>
                <Link className="button button--secondary" to="/articles/proving-a-500-command-rpg-economy">
                  Ashen 503-command numbers
                </Link>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
