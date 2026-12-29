import {useState, type KeyboardEvent, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import {CUMULATIVE_SCHEMA_LINES, TOUR_STEPS} from './steps';
import styles from './styles.module.css';

export default function GameTour(): ReactNode {
  const [stepIndex, setStepIndex] = useState(0);
  const [showFullSchema, setShowFullSchema] = useState(false);

  // Interactive micro-widgets inside steps 03, 05, 08
  const [ticketDebitOn, setTicketDebitOn] = useState(false);
  const [previewGold, setPreviewGold] = useState<number>(600);
  const [patchPct, setPatchPct] = useState<0 | 25 | 50>(25);

  const step = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  function go(next: number) {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, next));
    setStepIndex(clamped);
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
          '    update ChestTicket { Balance -= 1L }            // Try toggling this line below ->\n',
          '    // (missing!) update ChestTicket { Balance -= 1L }\n',
        )
      : step.code;

  const baseUpgradeCost = 400;
  const patchedUpgradeCost = Math.round(baseUpgradeCost * (1 + patchPct / 100));

  return (
    <div className={styles.wrap}>
      {/* Stepper rail 01..08 */}
      <div className={styles.stepperWrap}>
        <div className={styles.stepperBar}>
          <span>GUIDED WALKTHROUGH // 3-FEATURE RPG IN ~115 LINES</span>
          <span>
            STEP {step.num} / 0{TOUR_STEPS.length} · {step.feature}
          </span>
        </div>
        <div className={styles.stepperRail} role="tablist" aria-label="Guided RPG walkthrough steps">
          {TOUR_STEPS.map((s, idx) => {
            const active = idx === stepIndex;
            const visited = idx < stepIndex;
            return (
              <button
                key={s.id}
                id={`tour-step-btn-${s.id}`}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls={`tour-panel-${s.id}`}
                className={
                  active
                    ? styles.stepBtnActive
                    : visited
                      ? styles.stepBtnVisited
                      : styles.stepBtn
                }
                onClick={() => go(idx)}
                onKeyDown={e => onRailKeyDown(e, idx)}>
                <span className={styles.stepNum}>{s.num}</span>
                <strong>{s.shortTitle}</strong>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column lesson stage */}
      <article
        className={styles.stage}
        role="tabpanel"
        id={`tour-panel-${step.id}`}
        aria-labelledby={`tour-step-btn-${step.id}`}>
        {/* Header bar with title + Prev/Next */}
        <div className={styles.stageHead}>
          <div>
            <span className={styles.stageTag}>
              STEP {step.num} // {step.feature}
            </span>
            <h2>{step.title}</h2>
            <p className={styles.stageSummary}>{step.summary}</p>
          </div>
          <div className={styles.navBtns}>
            <button
              type="button"
              className={styles.navBtn}
              disabled={isFirst}
              onClick={() => go(stepIndex - 1)}>
              ← Prev
            </button>
            <button
              type="button"
              className={styles.navBtnPrimary}
              disabled={isLast}
              onClick={() => go(stepIndex + 1)}>
              Next →
            </button>
          </div>
        </div>

        {/* Two columns: Left = Schema code, Right = Compiler analysis & interactive proof */}
        <div className={styles.columns}>
          <div className={styles.codeCol}>
            <div className={styles.paneBar}>
              <span>{showFullSchema ? 'COMPLETE 3-FEATURE MVP (~115 LINES)' : step.filename}</span>
              <button
                type="button"
                className={styles.viewToggle}
                aria-pressed={showFullSchema}
                onClick={() => setShowFullSchema(v => !v)}>
                {showFullSchema ? 'Show step snippet' : 'View full ~115-line RPG'}
              </button>
            </div>

            <div className={styles.codeBox}>
              {showFullSchema ? (
                <CodeBlock language="conjure" showLineNumbers title="mini-rpg.conjure (all 3 features)">
                  {CUMULATIVE_SCHEMA_LINES}
                </CodeBlock>
              ) : (
                <CodeBlock
                  language={step.id === 'liveops-budgets' ? 'bash' : 'conjure'}
                  showLineNumbers
                  metastring={step.highlightLines ? `{${step.highlightLines}}` : undefined}
                  title={step.filename}>
                  {displayedCode}
                </CodeBlock>
              )}
            </div>

            <div className={styles.whyBox}>
              <span className={styles.whyTag}>WHY IT’S WRITTEN THIS WAY</span>
              <p>{step.why}</p>
            </div>
          </div>

          <div className={styles.proofCol} aria-live="polite">
            <div className={styles.paneBar}>
              <span>WHAT CONJURE DERIVES &amp; PROVES</span>
              <span className={styles.paneRight}>COMPILE + VERIFY</span>
            </div>

            {/* Optional bite-sized interactive widget for Steps 03, 05, 08 */}
            {step.interactive === 'chest-bug' && (
              <div className={styles.widget}>
                <div className={styles.widgetHead}>
                  <strong>Try breaking the rule</strong>
                  <button
                    type="button"
                    className={ticketDebitOn ? styles.chipGood : styles.chipBad}
                    onClick={() => setTicketDebitOn(v => !v)}>
                    {ticketDebitOn ? 'Remove ticket debit' : 'Add ticket debit fix'}
                  </button>
                </div>
                {!ticketDebitOn ? (
                  <p className={styles.widgetBad}>
                    <strong>verify-economy (exit 3 · 3.1s):</strong> Caught infinite gold loop —{' '}
                    <code>OpenIdleChest(1)</code> twice yields <code>0 → 600 → 1,200 Gold</code> at
                    zero cost.
                  </p>
                ) : (
                  <p className={styles.widgetGood}>
                    <strong>verify-economy (exit 0):</strong> Step 1 spends the chest ticket (
                    <code>1 → 0</code>); replaying the old 2-step attack fails on step 2 with{' '}
                    <code>NoTicket</code>.
                  </p>
                )}
              </div>
            )}

            {step.interactive === 'gear-preview' && (
              <div className={styles.widget}>
                <div className={styles.widgetHead}>
                  <strong>Live Preview (0 live DB writes)</strong>
                  <div className={styles.chipRow}>
                    <button
                      type="button"
                      className={previewGold === 600 ? styles.chipGood : styles.chip}
                      onClick={() => setPreviewGold(600)}>
                      Wallet: 600g
                    </button>
                    <button
                      type="button"
                      className={previewGold === 200 ? styles.chipBad : styles.chip}
                      onClick={() => setPreviewGold(200)}>
                      Wallet: 200g
                    </button>
                  </div>
                </div>
                {previewGold >= 400 ? (
                  <p className={styles.widgetGood}>
                    <strong>Preview(UpgradeGear) → Accepted:</strong> <code>Level: 1 → 2</code>,{' '}
                    <code>Gold: 600 → 200</code>, <code>InvestedGold: 0 → 400</code>. Button{' '}
                    <code>CanUpgrade</code> is enabled from the same rule.
                  </p>
                ) : (
                  <p className={styles.widgetBad}>
                    <strong>Preview(UpgradeGear) → Refused (InsufficientGold):</strong> 0 row diffs,
                    live save untouched. Button <code>CanUpgrade</code> auto-disables with exact
                    cause.
                  </p>
                )}
              </div>
            )}

            {step.interactive === 'patch-diff' && (
              <div className={styles.widget}>
                <div className={styles.widgetHead}>
                  <strong>Simulate LiveOps price patch</strong>
                  <div className={styles.chipRow}>
                    {([0, 25, 50] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        className={patchPct === p ? styles.chipGood : styles.chip}
                        onClick={() => setPatchPct(p)}>
                        {p === 0 ? 'Base (400g)' : `+${p}% (${Math.round(baseUpgradeCost * (1 + p / 100))}g)`}
                      </button>
                    ))}
                  </div>
                </div>
                <p className={styles.widgetGood}>
                  <strong>content-diff → HotReloadSafe:</strong> 1 cell changed (
                  <code>GearUpgradeConfig.GoldCost: 400 → {patchedUpgradeCost}</code>) · Blast
                  radius: <code>UpgradeGear</code> + <code>GearUpgradeCard</code>.
                </p>
              </div>
            )}

            <ul className={styles.proofList}>
              {step.proves.map(item => (
                <li
                  key={item.title}
                  className={
                    item.tone === 'wire'
                      ? styles.proofWire
                      : item.tone === 'server'
                        ? styles.proofServer
                        : styles.proofGold
                  }>
                  <span className={styles.proofTag}>{item.tag}</span>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ul>

            <div className={styles.takeawayBox}>
              <span>KEY TAKEAWAY</span>
              <strong>{step.takeaway}</strong>
            </div>
          </div>
        </div>

        {/* Bottom footer navigation */}
        <div className={styles.stageFoot}>
          <button
            type="button"
            className={styles.navBtn}
            disabled={isFirst}
            onClick={() => go(stepIndex - 1)}>
            ← {isFirst ? 'Start' : `Step ${TOUR_STEPS[stepIndex - 1].num}: ${TOUR_STEPS[stepIndex - 1].shortTitle}`}
          </button>

          {!isLast ? (
            <button
              type="button"
              className={styles.navBtnPrimary}
              onClick={() => go(stepIndex + 1)}>
              Step {TOUR_STEPS[stepIndex + 1].num}: {TOUR_STEPS[stepIndex + 1].shortTitle} →
            </button>
          ) : (
            <div className={styles.endLinks}>
              <Link className="button button--primary" to="/demos#pre-ship-verifier">
                Try the live demos →
              </Link>
              <Link className="button button--secondary" to="/articles/proving-a-500-command-rpg-economy">
                Read Ashen 503-command numbers
              </Link>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
