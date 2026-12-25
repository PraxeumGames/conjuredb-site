import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// Verbatim DonateToClan rule from platform.tsx — tucked inside an optional
// disclosure so curious engineers can peek without putting syntax on stage.
const DONATE_TO_CLAN = `command DonateToClan(amount: long) -> long {
    require @amount > 0 else InvalidAmount
    require me.Gold >= @amount else NotEnoughGold
    require me.ClanId != null else NotInClan
    require ClanMembership m (m.Clan == me.ClanId && m.Player == me.Id) else NotInClan
    require Clan c (c.Id == me.ClanId) else NoClan
    update me { Gold -= @amount }
    update c { Treasury += @amount }
    return me.Gold
}`;

type ProblemId = 'dupes' | 'offline' | 'ui' | 'plumbing';

const TABS: {id: ProblemId; num: string; label: string; sub: string}[] = [
  {id: 'dupes', num: '01', label: 'DUPES & CRASHES', sub: 'TRANSFERS & PAYOUTS'},
  {id: 'offline', num: '02', label: 'OFFLINE & ANTI-CHEAT', sub: 'SIGNAL VS. TAMPERING'},
  {id: 'ui', num: '03', label: 'STALE UI & SPAGHETTI', sub: 'SHARED STATE ON SCREEN'},
  {id: 'plumbing', num: '04', label: 'PLUMBING & LOCK-IN', sub: 'BOILERPLATE & HOSTING'},
];

export default function ProblemExplorer(): ReactNode {
  const [active, setActive] = useState<ProblemId>('dupes');
  const oreImg = useBaseUrl('/img/ashen-ore.webp');
  const goldImg = useBaseUrl('/img/clan-treasury/gold.webp');

  return (
    <div className={styles.explorer}>
      {/* Top 4-tab scenario selector */}
      <div className={styles.tabRail} role="tablist" aria-label="Metagame production problems">
        {TABS.map(tab => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`prob-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`prob-panel-${tab.id}`}
              className={selected ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn}
              onClick={() => setActive(tab.id)}>
              <span className={styles.tabNum}>{tab.num}</span>
              <span className={styles.tabText}>
                <strong>{tab.label}</strong>
                <small>{tab.sub}</small>
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 01: DUPES & CRASHES */}
      {active === 'dupes' && (
        <div
          className={styles.panel}
          role="tabpanel"
          id="prob-panel-dupes"
          aria-labelledby="prob-tab-dupes">
          <div className={styles.panelHead}>
            <span className={styles.panelTag}>SCENARIO 01 // CROSS-OWNER TRANSFERS</span>
            <h3>A server drops mid-transfer, or a player double-taps</h3>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.breaksPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeBad}>WHAT BREAKS TODAY</span>
                <span className={styles.paneSub}>3 PRODUCTION FAILURE MODES</span>
              </div>
              <ul className={styles.failureList}>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>The crash gap</strong>
                    <p>
                      Deduct 1,000 gold from the player, server restarts before the clan receives
                      it → gold vanishes. Credit first → infinite gold printer.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>The double-spend</strong>
                    <p>
                      Player taps <em>Donate</em> and <em>Buy Upgrade</em> on flaky mobile signal →
                      both read the same balance and succeed.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>The stuck payout</strong>
                    <p>
                      An auction closes, then the seller&apos;s purse hits its cap → you can&apos;t
                      unwind the sale and can&apos;t deliver the gold.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.solvedPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeGood}>WHAT HAPPENS WITH CONJURE</span>
                <span className={styles.paneSub}>
                  <img src={goldImg} alt="" width="14" height="14" /> DONATE 100G → IRONWOOD CLAN
                </span>
              </div>
              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>STEP 01</span>
                  <p>
                    Gold is reserved on the player before the clan decides — it cannot be
                    double-spent while the request is in flight.
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>STEP 02</span>
                  <p>Clan validates membership and commits the decision.</p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>STEP 03</span>
                  <p>
                    Host drops mid-transfer → client retries the same operation → server returns{' '}
                    <code>Duplicate</code>, gold moves <strong>once</strong>.
                  </p>
                </li>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>PRE-SHIP CHECK</span>
                  <p>
                    Rules whose payout can fail after a sale is final (like crediting a capped
                    seller purse) are caught before the game ever ships.
                  </p>
                </li>
              </ol>

              <details className={styles.peekDetails}>
                <summary>Peek at the 8-line rule</summary>
                <pre className={styles.peekCode}>
                  <code>{DONATE_TO_CLAN}</code>
                </pre>
              </details>

              <div className={styles.paneLinks}>
                <Link to="/demos#auction-safety">Try the auction payout demo →</Link>
                <Link to="/articles/borrow-checker-game-economies">
                  Read: A Borrow Checker for Game Economies →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 02: OFFLINE & ANTI-CHEAT */}
      {active === 'offline' && (
        <div
          className={styles.panel}
          role="tabpanel"
          id="prob-panel-offline"
          aria-labelledby="prob-tab-offline">
          <div className={styles.panelHead}>
            <span className={styles.panelTag}>SCENARIO 02 // MOBILE CONNECTIVITY &amp; INTEGRITY</span>
            <h3>Players lose signal, but trusting the device breaks the game</h3>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.breaksPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeBad}>WHAT BREAKS TODAY</span>
                <span className={styles.paneSub}>THE OFFLINE VS. CHEAT TRADEOFF</span>
              </div>
              <ul className={styles.failureList}>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Online-only kills retention</strong>
                    <p>A subway tunnel or bad cellular handoff freezes menus and drops sessions.</p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Client trust invites cheats</strong>
                    <p>
                      Saving progress locally and uploading a new balance lets anyone edit gold in
                      memory.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Two implementations drift</strong>
                    <p>
                      Maintaining one copy in Unity and another on the server produces subtle
                      exploits on every patch.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.solvedPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeGood}>WHAT HAPPENS WITH CONJURE</span>
                <span className={styles.paneSub}>ASHWOOD OUTPOST · +20% CLAN BONUS</span>
              </div>
              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>OFFLINE</span>
                  <p>
                    Player wins a battle with their saved <strong>+20%</strong> clan bonus (
                    <code>50 base + 10 clan = +60g</code>). Progress feels instant; actions go into
                    a local journal.
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>RECONNECT</span>
                  <p>
                    Server replays the journal with the same rules and confirms{' '}
                    <strong>+60g</strong> — never pays twice.
                  </p>
                </li>
                <li className={styles.traceWire}>
                  <span className={styles.traceTag}>TAMPERED</span>
                  <p>
                    Edited journal claiming <code>+999g</code> fails server replay — reward denied,
                    device rolled back to server state.
                  </p>
                </li>
              </ol>

              <div className={styles.paneLinks}>
                <Link to="/demos#gameplay-example">Try offline clan bonus →</Link>
                <Link to="/demos#replay">See tampered journal rejection →</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 03: STALE UI & EVENT SPAGHETTI */}
      {active === 'ui' && (
        <div
          className={styles.panel}
          role="tabpanel"
          id="prob-panel-ui"
          aria-labelledby="prob-tab-ui">
          <div className={styles.panelHead}>
            <span className={styles.panelTag}>SCENARIO 03 // LIVE SCREENS &amp; SHARED WALLETS</span>
            <h3>One purchase changes five things on screen</h3>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.breaksPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeBad}>WHAT BREAKS TODAY</span>
                <span className={styles.paneSub}>UI SYNC &amp; FRAME BUDGET DRIFT</span>
              </div>
              <ul className={styles.failureList}>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Buttons lie after a spend</strong>
                    <p>
                      Spending shared ore or stock leaves neighboring cards showing prices the
                      player can no longer afford.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Event-bus spaghetti</strong>
                    <p>
                      Every new feature adds listeners across <code>ShopPresenter</code>,{' '}
                      <code>InventoryMgr</code>, and <code>QuestSystem</code> until nobody knows
                      what triggers what.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Frame-budget leaks</strong>
                    <p>
                      Re-scanning whole tables every frame or manually diffing lists hurts mobile
                      performance.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.solvedPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeGood}>WHAT HAPPENS WITH CONJURE</span>
                <span className={styles.paneSub}>
                  <img src={oreImg} alt="" width="14" height="14" /> ASHEN PATHS · WALLET 8 → 2 ORE
                </span>
              </div>
              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>ACTION</span>
                  <p>
                    Player upgrades <strong>Dusk Raven</strong> (<code>−6 ore</code> from{' '}
                    <code>8 ore</code> wallet, leaving <code>2 ore</code>).
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>AUTO-UPDATE</span>
                  <p>
                    <strong>Astral Wisp</strong> (needs <code>5 ore</code>) flips from{' '}
                    <em>Upgrade</em> → <em>Needs 5 ore</em> automatically.
                  </p>
                </li>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>SHARED STOCK</span>
                  <p>
                    Buying a Rune Shard with gold automatically updates the gem pack drawing from
                    the same shelf — zero manual refresh code.
                  </p>
                </li>
              </ol>

              <div className={styles.paneLinks}>
                <Link to="/demos#companions">Try companion upgrades →</Link>
                <Link to="/demos#reactive-ui">Try multi-currency shop →</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 04: BACKEND PLUMBING & LOCK-IN */}
      {active === 'plumbing' && (
        <div
          className={styles.panel}
          role="tabpanel"
          id="prob-panel-plumbing"
          aria-labelledby="prob-tab-plumbing">
          <div className={styles.panelHead}>
            <span className={styles.panelTag}>SCENARIO 04 // STUDIO VELOCITY &amp; OWNERSHIP</span>
            <h3>Months spent rebuilding infrastructure instead of your game</h3>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.breaksPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeBad}>WHAT BREAKS TODAY</span>
                <span className={styles.paneSub}>INFRASTRUCTURE TAX &amp; VENDOR LOCK-IN</span>
              </div>
              <ul className={styles.failureList}>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Endless boilerplate</strong>
                    <p>
                      Every studio rewrites save serialization, schema migrations, retry queues,
                      server clocks, support grants, and GDPR deletion.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Per-CCU cloud tax</strong>
                    <p>
                      Managed backends scale your bill faster than your revenue — or lock your
                      economy inside a black box you can&apos;t debug.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Feature tangle</strong>
                    <p>
                      Logic smeared across global managers makes carrying a battle pass or shop to
                      the next game impossible.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.solvedPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeGood}>WHAT HAPPENS WITH CONJURE</span>
                <span className={styles.paneSub}>ONE FEATURE MODEL · YOUR SERVERS</span>
              </div>
              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>ONE MODEL</span>
                  <p>
                    Tables, rules, and UI views live together by feature module — clean to extend,
                    clean to carry into your next project.
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>YOUR INFRA</span>
                  <p>
                    Self-hosted .NET / Orleans backend + Postgres + object snapshots. Zero Conjure
                    cloud required, no per-CCU bill.
                  </p>
                </li>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>YOUR ENGINE</span>
                  <p>
                    Combat simulation, rendering, UI layout, sign-in, and payments stay in ordinary
                    C#.
                  </p>
                </li>
              </ol>

              <div className={styles.paneLinks}>
                <Link to="/platform">See the platform overview →</Link>
                <Link to="/how-it-works">See how it works under the hood →</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
