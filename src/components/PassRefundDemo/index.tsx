import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import {TRACKING, CLAIM_TIER, REFUND_POLICY} from './schemaExample';
import styles from './styles.module.css';

const TIERS = ['blade', 'armor', 'cache', 'relic', 'armor', 'cache', 'relic', 'blade', 'armor', 'cache'] as const;
const FULL_VALUE = 1000;
const SALE_VALUE = 500;
const STEPS = [
  {event: 'Original purchase', status: 'All rewards used', copy: 'Start with both rules in the same place: the player paid full price and already used all ten rewards.'},
  {event: 'First refund', status: 'Premium pass available', copy: 'The player gets their money back. The used rewards can’t be taken back, so the game records their value as 1,000 gems owed.'},
  {event: 'Half-price rebuy', status: 'Pass bought again · 50% off', copy: ''},
  {event: 'Second refund', status: 'Sale purchase refunded', copy: ''},
] as const;
type Policy = 'designed' | 'naive';
const number = (n: number) => n.toLocaleString('en-US');

function debtAt(step: number, policy: Policy): number {
  if (step === 0) return 0;
  if (step === 1) return FULL_VALUE;
  if (step === 2) return policy === 'designed' ? FULL_VALUE - SALE_VALUE : 0;
  return policy === 'designed' ? FULL_VALUE : SALE_VALUE;
}

export default function PassRefundDemo(): ReactNode {
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<'play' | 'code'>('play');
  const [policy, setPolicy] = useState<Policy>('naive');

  function choosePolicy(next: Policy) {
    if (next === policy) return;
    setPolicy(next);
    setStep(0);
  }
  const stage = STEPS[step];
  const art = useBaseUrl('/img/pass-refunds/');
  const debt = debtAt(step, policy);
  const delta = step === 0 ? 0 : debt - debtAt(step - 1, policy);
  const explanation = step < 2 ? stage.copy
    : step === 2
      ? policy === 'designed'
        ? 'The discounted pass is worth 500 gems, so it only pays down 500 of the 1,000 owed. No new rewards are issued.'
        : 'The game wipes the full 1,000-gem debt just because the pass was bought again. But the new pass is worth only 500 gems.'
      : policy === 'designed'
        ? 'The game reverses exactly the 500-gem credit. With both purchases refunded and the same rewards kept, the player still owes the original 1,000 gems.'
        : 'Both purchases have now been refunded. The player kept the same rewards but owes just 500 gems instead of 1,000. The discount erased the rest.';

  return (
    <section id="pass-refunds" className={`cdb-section ${styles.section}`} aria-labelledby="pass-refunds-title">
      <div className="container">
        <header className={styles.intro}>
          <div>
            <span className="cdb-kicker">06 · Season Pass refunds · Commerce RFC</span>
            <h2 id="pass-refunds-title">Same rewards. 500 gems of debt gone?</h2>
          </div>
          <p>A player refunds a pass after using its rewards. Now they buy it again at half price, then get another refund. See how the sale can erase half of what they owe without taking back a single reward.</p>
        </header>
        <div className={styles.frame}>
          <div className={styles.top}>
            <span className={styles.brand}>ASHEN PATHS <span>/</span> SEASON PASS</span>
            <div className={styles.viewPicker}>
              <span className={styles.simBadge}>DESIGN SIMULATION</span>
              <div className={styles.tabs} role="group" aria-label="Season Pass demo view">
                <button type="button" aria-pressed={tab === 'play'} onClick={() => setTab('play')}>Try it</button>
                <button type="button" aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Code</button>
              </div>
            </div>
          </div>
          {tab === 'play' ? <div className={styles.body}>
            <div className={styles.game}>
              <div className={styles.banner} style={{backgroundImage: `linear-gradient(90deg, #1d1521f0 1%, #211828a8 42%, #26193714 85%), url("${art}banner.webp")`}}>
                <span className={styles.kicker}>SEASON 01 · PREMIUM TRACK</span>
                <h3>The Ashen Oath</h3>
                <span className={styles.gameStatus} data-step={step}>{stage.status}</span>
              </div>
              <div className={styles.track}>
                <div className={styles.trackHeader}><span>Reward track</span><strong>10 / 10 already used</strong></div>
                <ol className={styles.tiers} aria-label="All ten rewards were used before the first refund">
                  {TIERS.map((reward, i) => <li key={i} className={styles.reward} aria-label={`Tier ${i+1}: ${reward}, already used`}>
                    <span className={styles.tierNumber}>{String(i+1).padStart(2, '0')}</span>
                    <img src={`${art}${reward}.webp`} width="54" height="54" alt="" loading="lazy" />
                    <span className={styles.used} aria-hidden="true">✓</span>
                  </li>)}
                </ol>
                <p className={styles.trackNote}>Already used before the first refund. The player keeps their value under either rule.</p>
              </div>
              {step === 1 && <div className={styles.offer} aria-label="Season Pass offer">
                <div>
                  <div className={styles.offerTitle}>Premium Pass <span className={styles.saleBadge}>50% OFF</span></div>
                  <div className={styles.price}><s>1,000</s> <strong>500</strong> <span>gems of offer value</span></div>
                </div>
                <button type="button" className={styles.action} onClick={() => setStep(2)}>
                  Buy pass <span aria-hidden="true">→</span>
                </button>
              </div>}
              <ol className={styles.timeline} aria-label="Purchase history">
                {STEPS.map((item, i) => <li key={item.event} aria-current={i === step ? 'step' : undefined} data-completed={i < step}>
                  <span className={styles.stepMark} aria-hidden="true">{i < step ? '✓' : i+1}</span><span>{item.event}</span>
                </li>)}
              </ol>
            </div>
            <div className={styles.ledger}>
              <div className={styles.kicker}>SIMULATION CONTROLS</div>
              <fieldset className={styles.policies}>
                <legend className={styles.visuallyHidden}>Compare refund rules</legend>
                <label data-selected={policy === 'naive'} className={styles.policy}><input type="radio" name="pass-refund-policy" checked={policy === 'naive'} onChange={() => choosePolicy('naive')} /> Buggy rule</label>
                <label data-selected={policy === 'designed'} className={styles.policy}><input type="radio" name="pass-refund-policy" checked={policy === 'designed'} onChange={() => choosePolicy('designed')} /> Refund-aware</label>
              </fieldset>
              <p className={styles.policyNote}>{policy === 'naive' ? 'Buying again clears the old debt.' : 'Buying again only credits the new pass’s value.'} <span>Switching rules restarts the demo.</span></p>
              <div className={styles.storeTools}>
                <span className={styles.kicker}>STORE EVENT</span>
                {step === 0 && <button type="button" className={styles.toolButton} onClick={() => setStep(1)}>Simulate original refund</button>}
                {step === 1 && <p>Waiting for the player to buy the discounted pass.</p>}
                {step === 2 && <button type="button" className={styles.toolButton} onClick={() => setStep(3)}>Simulate sale refund</button>}
                {step === 3 && <button type="button" className={styles.toolButton} onClick={() => choosePolicy(policy === 'naive' ? 'designed' : 'naive')}>
                  {policy === 'naive' ? 'Replay with the refund-aware rule' : 'Replay with the buggy rule'}
                </button>}
              </div>
              <div aria-live="polite" aria-atomic="true" className={styles.readout}>
                <span className={styles.muted}>Gems the player still owes</span>
                <div className={styles.amount}>
                  <img src={`${art}gems.webp`} width="35" height="35" alt="" />
                  <strong data-debt={debt}>{number(debt)}</strong><span>gems</span>
                </div>
                <div className={styles.change} data-change={delta < 0 ? 'lower' : delta > 0 ? 'higher' : 'none'}>
                  {delta === 0 ? 'No refund yet' : `${delta < 0 ? '−' : '+'}${number(Math.abs(delta))} gems · ${stage.event}`}
                </div>
                <p>{explanation}</p>
              </div>
              {step === 3 && <div className={styles.compare} aria-label="Final debt comparison after both purchases were refunded">
                <span><small>Buggy rule</small><b>500 owed</b><em>500 erased</em></span>
                <span><small>Refund-aware</small><b>1,000 owed</b><em>Nothing erased</em></span>
              </div>}
            </div>
          </div>
          : <div className={styles.code}>
            <span className={styles.kicker}>CONJURE RULES · PROPOSED COMMERCE DESIGN (RFC)</span>
            <p className={styles.codeIntro}>The studio defines what a tier grants and what the game can take back. The platform tracks which purchase paid for the tier and handles debt and refunds. The browser demo simulates this design; it does not run these commands.</p>
            <div className={styles.codeGrid}>
              <div>
                <CodeBlock language="conjure" showLineNumbers title="1 · Premium tier claim" metastring="{5-8,20-22}">{CLAIM_TIER}</CodeBlock>
                <p>The purchase line ties the reward and claim record to this purchase. <code>(cause: none)</code> keeps the free-track gold out of the refund.</p>
              </div>
              <div>
                <CodeBlock language="conjure" showLineNumbers title="2 · Optional refund policy" metastring="{2,4,8,12-13}">{REFUND_POLICY}</CodeBlock>
                <p><code>takeable</code> limits deletion to intact, eligible rewards. <code>origin</code> and <code>freeze</code> let the game lock derived items instead. Neither writes to the gem balance.</p>
              </div>
            </div>
            <div className={styles.rfcResult}>
              <strong>What the game does not write: the rebuy credit</strong>
              <p>These ten item rewards were already used, so the new purchase adopts their claim records without granting them again. The platform credits 50 gems per tier (500 total) against the original debt, then reverses exactly that credit if the sale purchase is refunded. No custom debt reset is needed.</p>
            </div>
            <details className={styles.schemaDetails}>
              <summary>Show the currency and origin markers</summary>
              <CodeBlock language="conjure" showLineNumbers title="Schema excerpts" metastring="{3,7}">{TRACKING}</CodeBlock>
            </details>
          </div>}
          <footer className={styles.footer}>
            Illustrates the refund design. No payment or store events are sent.
            <Link to="/articles/four-refund-bugs#4-bounded-rebuy-adoption-and-suspended-grants">Read the design →</Link>
          </footer>
        </div>
      </div>
    </section>
  );
}
