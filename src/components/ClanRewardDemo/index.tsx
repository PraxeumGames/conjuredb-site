import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import CodeBlock from '@theme/CodeBlock';
import {PINNED_VIEW, BATTLE_COMMAND, SOURCE_TABLES} from './schemaExample';
import styles from './styles.module.css';

const START_GOLD = 100;
const BASE_REWARD = 50;
const CLAN_BONUS_PERCENT = 20;
const EXTRA_GOLD = BASE_REWARD * CLAN_BONUS_PERCENT / 100;
const REWARD = BASE_REWARD + EXTRA_GOLD;
const PIN = 'v7';

const STEPS = [
  {title: 'Ashwood Outpost', event: 'Your clan bonus is ready', status: 'Last confirmed balance', verdict: 'Pin ready',
    detail: 'The game has saved the latest clan bonus while online. See what happens when the connection drops.'},
  {title: 'Ashwood Outpost', event: 'Offline battle available', status: 'Last confirmed balance', verdict: 'Offline',
    detail: 'The clan bonus stays active even though the game can’t reach the clan server.'},
  {title: 'Victory', event: 'Reward earned offline', status: 'Saved on this device', verdict: 'Pending',
    detail: 'The battle earned 60 gold offline: 50 base and 10 from the clan. The player can keep playing before the server replies.'},
  {title: 'Reward confirmed', event: 'Same reward, now verified', status: 'Confirmed by server', verdict: 'Verified',
    detail: 'The same 60 gold is now confirmed. Reconnecting didn’t pay the reward again.'},
] as const;

export default function ClanRewardDemo(): ReactNode {
  useBrokenLinks().collectAnchor('gameplay-example');
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState<'play' | 'code'>('play');
  const step = STEPS[selected];
  const art = useBaseUrl('/img/clan-treasury/');
  const online = selected === 0 || selected === 3;
  const won = selected >= 2;

  return (
    <section id="gameplay-example" className={`cdb-section cdb-surface ${styles.section}`}>
      <div className="container">
        <div className={styles.flowWrap}>
          <div className={styles.flowIntro}>
            <div>
              <span className="cdb-kicker">01 · Offline clan bonus · Checked rules</span>
              <h2>Go offline. Keep your clan bonus.</h2>
            </div>
            <p>Lose the connection and win a battle. The game still uses your clan’s +20% gold bonus, then verifies the same reward when you reconnect.</p>
          </div>
          <div className={styles.flow}>
            <div className={styles.flowTop}>
              <span className={styles.brand}>ASHEN PATHS <span>/</span> ASHWOOD OUTPOST</span>
              <div className={styles.tabs} role="group" aria-label="Offline bonus demo view">
                <button type="button" onClick={() => setTab('play')} aria-pressed={tab === 'play'}>Try it</button>
                <button type="button" onClick={() => setTab('code')} aria-pressed={tab === 'code'}>Code</button>
              </div>
            </div>
            {tab === 'play' ? <>
            <div className={styles.sides}>
              <div className={styles.game}>
                <div className={styles.scene}>
                  <img className={styles.vista} alt="" src={`${art}outpost.webp`} width={1100} height={550} loading="lazy" />
                  <div className={styles.sceneText} key={selected} aria-live="polite">
                    <span>ASHWOOD OUTPOST</span>
                    <h3>{step.title}</h3>
                    <strong>{step.event}</strong>
                  </div>
                  <span className={styles.connection} data-online={online}>{online ? 'Online' : 'Offline'}</span>
                </div>
                <div className={styles.bonus}>
                  <img src={`${art}clan.webp`} width="46" height="46" alt="" />
                  <div><small>Ironwood Clan · War Chest</small><strong>+{CLAN_BONUS_PERCENT}% battle gold</strong></div>
                  <span>{online ? 'Active' : 'Active offline'}</span>
                </div>
                <dl className={styles.wallet} aria-live="polite" aria-label="Player purse and battle reward">
                  <div>
                    <dt>Player purse</dt>
                    <dd><img src={`${art}gold.webp`} alt="" width="24" height="24" /><strong>{START_GOLD + (won ? REWARD : 0)}</strong> gold</dd>
                    <dd className={styles.balanceStatus}>{step.status}</dd>
                  </div>
                  <div>
                    <dt>{won ? 'Battle reward earned' : 'Battle reward preview'}</dt>
                    <dd className={styles.rewardMath}>{BASE_REWARD} base <span>+</span> {EXTRA_GOLD} clan <span>=</span> <strong>{REWARD}</strong> gold</dd>
                    <dd className={styles.balanceStatus}>{won ? (online ? 'Confirmed without a second payout' : 'Gold already in your purse') : 'Includes your saved clan bonus'}</dd>
                  </div>
                </dl>
                <div className={styles.playerAction}>
                  {selected === 0 && <span>Cut the connection to try this battle offline.</span>}
                  {selected === 1 && <button type="button" className={styles.action} onClick={() => setSelected(2)}>Win battle <span aria-hidden="true">→</span></button>}
                  {selected >= 2 && <span>{selected === 2 ? 'Battle complete. Reconnect to verify the reward.' : 'Battle complete. Your gold is confirmed.'}</span>}
                </div>
              </div>
              <div className={styles.engine}>
                <div className={styles.panelHead}>SIMULATION CONTROLS</div>
                <div className={styles.tools}>
                  {selected === 0 && <button type="button" onClick={() => setSelected(1)}>Cut the connection</button>}
                  {selected === 1 && <p>No server connection. Win the battle in the player view.</p>}
                  {selected === 2 && <button type="button" onClick={() => setSelected(3)}>Reconnect device</button>}
                  {selected === 3 && <button type="button" onClick={() => setSelected(0)}>Reset demo</button>}
                </div>
                <div className={styles.engineBody} aria-live="polite">
                  <div className={styles.traceHeader}>
                    <span className={styles.commandLabel}>How the pin works</span>
                    <span className={styles.verdict} data-verdict={step.verdict}>{step.verdict}</span>
                  </div>
                  <div className={styles.pin}><code>Clan bonus · {PIN}</code><span>Saved from the server</span></div>
                  <ol className={styles.trace}>
                    <li><b>Before going offline</b><p>The device saves a version of the clan’s reward bonus.</p></li>
                    {selected >= 1 && <li><b>Offline</b><p>{won ? 'WinBattle records the version it used. It doesn’t send a gold balance to overwrite.' : 'The device can use the saved bonus without writing to the clan’s state.'}</p></li>}
                    {selected === 3 && <li><b>Back online</b><p>The server checks the pin and replays the battle reward with that version. This pin is still valid, so the reward stays at {REWARD}.</p></li>}
                  </ol>
                </div>
              </div>
            </div>
            <p className={styles.detail} aria-live="polite">{step.detail}</p>
            </> : (
              <div className={styles.code}>
                <p className={styles.codeIntro}>The studio declares which clan value can be used offline and how it changes a reward. In this example the base reward is 50 gold; the bonus comes from the clan, not from a command argument.</p>
                <div className={styles.codeGrid}>
                  <div>
                    <CodeBlock language="conjure" showLineNumbers title="1 · Publish a pinnable clan bonus" metastring="{2}">{PINNED_VIEW}</CodeBlock>
                    <p><code>pin_window</code> limits which saved versions the server can accept. This demo uses a pin that is still within the window.</p>
                  </div>
                  <div>
                    <CodeBlock language="conjure" showLineNumbers title="2 · Read it in the battle command" metastring="{3-6}">{BATTLE_COMMAND}</CodeBlock>
                    <p>The command only changes the player’s gold. It never writes to the clan.</p>
                  </div>
                </div>
                <details>
                  <summary>Show source tables</summary>
                  <CodeBlock language="conjure" showLineNumbers title="Source tables">{SOURCE_TABLES}</CodeBlock>
                </details>
                <p className={styles.codeFoot}>The runtime records which version the command read. The server verifies against a trusted copy, not a bonus value or balance supplied by the device.</p>
              </div>
            )}
            <footer className={styles.footer}>
              Illustrates a pin within its allowed freshness window.
              <Link to="/articles/borrow-checker-game-economies">Read about pinned clan bonuses →</Link>
            </footer>
          </div>
        </div>
      </div>
    </section>
  );
}
