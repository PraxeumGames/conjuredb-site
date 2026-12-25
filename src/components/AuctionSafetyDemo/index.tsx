import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import {buy, collect, rejectedBuy, diagnostic, rejectedLine} from './fixture';
import styles from './styles.module.css';

type Rule = 'direct' | 'collect';
type Result = 'unchecked' | 'rejected' | 'accepted';
type Lot = 'listed' | 'sold' | 'paid';

const PRICE = 100;
const CAP = 1000;

export default function AuctionSafetyDemo(): ReactNode {
  const [rule, setRule] = useState<Rule>('direct');
  const [result, setResult] = useState<Result>('unchecked');
  const [lot, setLot] = useState<Lot>('listed');
  const [wallet, setWallet] = useState(CAP);
  const [tab, setTab] = useState<'scene' | 'code'>('scene');
  const background = useBaseUrl('/img/auction-vault.webp');
  const closed = useBaseUrl('/img/auction-chest-closed.webp');
  const open = useBaseUrl('/img/auction-chest-open.webp');
  const gold = useBaseUrl('/img/auction-gold.webp');
  const pending = lot === 'sold';
  const paid = lot === 'paid';

  function changeRule(next: Rule) {
    if (rule === next) return;
    setRule(next);
    setResult('unchecked');
  }
  function reset() {
    setRule('direct');
    setResult('unchecked');
    setLot('listed');
    setWallet(CAP);
    setTab('scene');
  }

  return (
    <section id="auction-safety" className={`cdb-section ${styles.section}`} aria-labelledby="auction-title">
      <div className="container">
        <header className={styles.intro}>
          <div>
            <span className="cdb-kicker">02 · Auction payout safety · Pre-ship check</span>
            <h2 id="auction-title">The lot sold. Can the seller still get paid?</h2>
          </div>
          <p>Three owners: the buyer, the auction house and the seller. Try a payout that can fail after the sale is final, then fix the rule without writing a refund handler.</p>
        </header>
        <div className={styles.board}>
          <div className={styles.top}>
            <span className={styles.market}>ASHEN PATHS <span> /  Night Market</span></span>
            <div className={styles.tabs} role="group" aria-label="Demo view">
              <button type="button" aria-pressed={tab === 'scene'} onClick={() => setTab('scene')}>Try it</button>
              <button type="button" aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Code</button>
            </div>
          </div>
          <div className={tab === 'code' ? `${styles.body} ${styles.codeLayout}` : styles.body}>
            {tab === 'scene' ? (
              <div className={styles.vault} style={{backgroundImage: `linear-gradient(180deg,#100d18a8 1%,#130e1730 46%,#141018ef 91%), url("${background}")`}}>
                <div className={styles.lotTitle}>
                  <span className={styles.small}>LOT 01 <span>·</span> AUCTION HOUSE</span>
                  <h3>The Ember Cache</h3>
                </div>
                <img className={`${styles.chest} ${lot !== 'listed' ? styles.open : ''}`} src={lot === 'listed' ? closed : open} alt="" width="420" height="420" loading="lazy" />
                <div className={styles.lotState} aria-live="polite">
                  <span className={styles.pill} data-lot={lot}>{paid ? 'PAID OUT' : pending ? 'SOLD · PROCEEDS HELD' : 'LISTED · 100 GOLD'}</span>
                </div>
                <div className={styles.balances}>
                  <div><small>Seller’s purse</small><strong><img src={gold} alt="" width="24" height="24" /> {wallet.toLocaleString('en-US')} <span>/ 1,000</span></strong></div>
                  <div><small>Collectible proceeds</small><strong><img src={gold} alt="" width="24" height="24" /> {pending ? PRICE : 0} <span>gold</span></strong></div>
                </div>
              </div>
            ) : (
              <div className={styles.code}>
                <span className={styles.small}>CONJURE RULES · AUCTION MODULE</span>
                <CodeBlock language="conjure" showLineNumbers metastring={rule === 'direct' ? `{${rejectedLine}}` : undefined} title={rule === 'direct' ? 'Buy — direct seller credit' : 'Buy — record the sale'}>
                  {rule === 'direct' ? rejectedBuy : buy}
                </CodeBlock>
                {rule === 'collect' && <CodeBlock language="conjure" showLineNumbers title="CollectProceeds — seller claims separately">{collect}</CodeBlock>}
              </div>
            )}
            <div className={styles.controls}>
              <fieldset disabled={lot !== 'listed'}>
                <legend className={styles.small}>01 · PAYOUT RULE</legend>
                <label className={styles.choice} data-selected={rule === 'direct'}>
                  <input type="radio" name="auction-rule" checked={rule === 'direct'} onChange={() => changeRule('direct')} />
                  <span><strong>Pay the seller on sale</strong><small>Credit their purse after the auction closes.</small></span>
                </label>
                <label className={styles.choice} data-selected={rule === 'collect'}>
                  <input type="radio" name="auction-rule" checked={rule === 'collect'} onChange={() => changeRule('collect')} />
                  <span><strong>Let the seller collect</strong><small>Record proceeds now. Collect into their own purse later.</small></span>
                </label>
              </fieldset>
              <div>
                <div className={styles.small}>02 · BUILD &amp; PLAY</div>
                {lot === 'listed' && result !== 'accepted' && (
                  <button type="button" className={styles.primary} onClick={() => setResult(rule === 'direct' ? 'rejected' : 'accepted')}>Check build</button>
                )}
                {result === 'accepted' && lot === 'listed' && (
                  <button type="button" className={styles.primary} onClick={() => setLot('sold')}>Buy the cache · 100 gold</button>
                )}
                {pending && wallet + PRICE > CAP && (
                  <button type="button" className={styles.primary} onClick={() => setWallet(value => value - PRICE)}>Make room · Spend 100 gold</button>
                )}
                {pending && wallet + PRICE <= CAP && (
                  <button type="button" className={styles.primary} onClick={() => {setWallet(wallet + PRICE); setLot('paid');}}>Collect 100 gold</button>
                )}
                <div role="status" className={styles.feedback} data-result={result}>
                  {result === 'unchecked' && <><strong>Not checked yet</strong><p>The seller’s purse starts full. Can this rule safely settle every sale?</p></>}
                  {result === 'rejected' && <><strong>Build rejected · DP1203</strong><p>The purse can reject the credit after the sale is final. No purchase ran.</p><details><summary>Compiler diagnostic</summary><pre>{diagnostic}</pre></details></>}
                  {result === 'accepted' && lot === 'listed' && <><strong>Build accepted</strong><p>The auction records what it owes without writing to the seller’s purse.</p></>}
                  {pending && wallet + PRICE > CAP && <><strong>Sold. The gold is still owed.</strong><p>A full purse can wait. The sale is final, but the seller hasn’t collected.</p></>}
                  {pending && wallet + PRICE <= CAP && <><strong>Room for the payout</strong><p>The seller can now collect the recorded proceeds.</p></>}
                  {paid && <><strong>Paid once · 100 gold</strong><p>The auction marks the proceeds collected. There is nothing left to claim.</p></>}
                </div>
              </div>
            </div>
          </div>
          <footer className={styles.footer}>
            <span>Recorded compiler results · Simulated sale and payout</span>
            <button type="button" onClick={reset}>Reset demo</button>
          </footer>
        </div>
        <Link className={styles.more} to="/articles/borrow-checker-game-economies">Read A Borrow Checker for Game Economies →</Link>
      </div>
    </section>
  );
}
