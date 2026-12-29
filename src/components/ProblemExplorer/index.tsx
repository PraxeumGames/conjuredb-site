import {useState, type KeyboardEvent, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import styles from './styles.module.css';

// Verbatim DonateToClan rule from platform.tsx (wrapped cleanly to avoid horizontal clipping)
const DONATE_TO_CLAN = `command DonateToClan(amount: long) -> long {
    require @amount > 0 else InvalidAmount
    require me.Gold >= @amount else NotEnoughGold
    require me.ClanId != null else NotInClan
    require ClanMembership m (
        m.Clan == me.ClanId && m.Player == me.Id
    ) else NotInClan
    require Clan c (c.Id == me.ClanId) else NoClan
    update me { Gold -= @amount }
    update c { Treasury += @amount }
    return me.Gold
}`;

type ProblemId = 'dupes' | 'offline' | 'ui' | 'verifier';
type DupeStep = 'idle' | 'crashed' | 'recovered';
type OfflineStep = 'offline' | 'pending_honest' | 'pending_tampered' | 'verified' | 'rejected';

const TABS: {id: ProblemId; num: string; label: string; sub: string}[] = [
  {id: 'dupes', num: '01', label: 'DUPES & CRASHES', sub: 'TRANSFERS & PAYOUTS'},
  {id: 'offline', num: '02', label: 'OFFLINE & ANTI-CHEAT', sub: 'SIGNAL VS. TAMPERING'},
  {id: 'ui', num: '03', label: 'STALE UI & SPAGHETTI', sub: 'SHARED STATE ON SCREEN'},
  {id: 'verifier', num: '04', label: 'ECONOMY & FORMULA BUGS', sub: 'PRE-SHIP VERIFICATION'},
];

export default function ProblemExplorer(): ReactNode {
  const [active, setActive] = useState<ProblemId>('dupes');

  // Tab 01 live crash-recovery + double-spend block micro-sim
  const [dupeStep, setDupeStep] = useState<DupeStep>('idle');
  const [doubleSpendBlocked, setDoubleSpendBlocked] = useState(false);

  // Tab 02 live offline & tamper micro-sim
  const [offlineStep, setOfflineStep] = useState<OfflineStep>('offline');

  // Tab 03 live companion shared-wallet micro-sim
  const [upgradedPet, setUpgradedPet] = useState<'raven' | 'wisp' | null>(null);

  // Tab 04 live pre-ship economy verifier micro-sim
  const [chestPatched, setChestPatched] = useState(false);

  const oreImg = useBaseUrl('/img/ashen-ore.webp');
  const goldImg = useBaseUrl('/img/clan-treasury/gold.webp');
  const ravenImg = useBaseUrl('/img/dusk-raven.webp');
  const wispImg = useBaseUrl('/img/astral-wisp.webp');

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next !== null) {
      e.preventDefault();
      const target = TABS[next];
      setActive(target.id);
      document.getElementById(`prob-tab-${target.id}`)?.focus();
    }
  }

  // Derived values for Tab 01 (1,000g player balance, 5,000g clan treasury, 500g transfer)
  const playerGold = dupeStep === 'idle' ? 1000 : 500;
  const clanTreasury = dupeStep === 'idle' ? 5000 : 5500;

  // Derived values for Tab 02
  const deviceGold =
    offlineStep === 'pending_honest' || offlineStep === 'verified'
      ? 160
      : offlineStep === 'pending_tampered'
        ? 1099
        : 100;
  const serverGold = offlineStep === 'verified' ? 160 : 100;
  const isOnline = offlineStep === 'verified' || offlineStep === 'rejected';

  // Derived values for Tab 03
  const oreLeft = upgradedPet === 'raven' ? 2 : upgradedPet === 'wisp' ? 3 : 8;
  const ravenLv = upgradedPet === 'raven' ? 2 : 1;
  const wispLv = upgradedPet === 'wisp' ? 2 : 1;

  function resetDupe() {
    setDupeStep('idle');
    setDoubleSpendBlocked(false);
  }

  return (
    <div className={styles.explorer}>
      {/* Top 3-tab WAI-ARIA scenario selector */}
      <div className={styles.tabRail} role="tablist" aria-label="Metagame production problems">
        {TABS.map((tab, idx) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`prob-tab-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              aria-selected={selected}
              aria-controls={`prob-panel-${tab.id}`}
              className={selected ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn}
              onClick={() => setActive(tab.id)}
              onKeyDown={e => onTabKeyDown(e, idx)}>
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
            <span className={styles.panelTag}>SCENARIO 01 · CROSS-OWNER TRANSFERS</span>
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
                      Deduct 500 gold from the player, server restarts before the clan receives it →
                      gold vanishes. Credit first → infinite gold printer.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>The double-spend</strong>
                    <p>
                      Player taps <em>Donate 500g</em> and <em>Buy 800g Upgrade</em> on flaky mobile
                      signal → both read the same 1,000g balance and succeed.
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
                <span className={styles.badgeGood}>TRY IT · WITH CONJURE</span>
                <span className={styles.paneSub}>
                  <img src={goldImg} alt="" width="14" height="14" /> DONATE 500G → IRONWOOD CLAN
                </span>
              </div>

              {/* Live crash-recovery + double-spend protection micro-simulator */}
              <div className={styles.simBox} aria-live="polite">
                <div className={styles.simMeters}>
                  <div>
                    <span>PLAYER AVAILABLE</span>
                    <strong>{playerGold.toLocaleString('en-US')} gold</strong>
                    <small>
                      {dupeStep === 'idle'
                        ? '1,000g free to spend'
                        : dupeStep === 'crashed'
                          ? '500g held in flight · op #8f4a'
                          : 'Debited once · 500g remaining'}
                    </small>
                  </div>
                  <div>
                    <span>CLAN TREASURY</span>
                    <strong>{clanTreasury.toLocaleString('en-US')} gold</strong>
                    <small>
                      {dupeStep === 'idle'
                        ? 'Awaiting transfer'
                        : dupeStep === 'crashed'
                          ? 'Clan committed · reply lost on crash'
                          : 'Credited once · op #8f4a settled'}
                    </small>
                  </div>
                </div>

                {(doubleSpendBlocked || dupeStep === 'recovered') && (
                  <div className={styles.simReceipt}>
                    {doubleSpendBlocked && dupeStep === 'crashed' && (
                      <span className={styles.receiptWarn}>
                        [BLOCKED] 800g upgrade rejected — only 500g available while op #8f4a holds 500g.
                      </span>
                    )}
                    {dupeStep === 'recovered' && (
                      <span className={styles.receiptGood}>
                        [RECEIPT] RETRY op #8f4a → Duplicate · 0 extra gold moved (500g settled once).
                      </span>
                    )}
                  </div>
                )}

                <div className={styles.simControls}>
                  {dupeStep === 'idle' && (
                    <button
                      type="button"
                      className={styles.simPrimary}
                      onClick={() => {
                        setDupeStep('crashed');
                        setDoubleSpendBlocked(false);
                      }}>
                      Donate 500g (drop host mid-flight) →
                    </button>
                  )}
                  {dupeStep === 'crashed' && (
                    <>
                      <button
                        type="button"
                        className={styles.simPrimary}
                        onClick={() => setDupeStep('recovered')}>
                        Retry same request (op #8f4a) →
                      </button>
                      <button
                        type="button"
                        className={styles.simDanger}
                        onClick={() => setDoubleSpendBlocked(true)}>
                        Try buying 800g upgrade
                      </button>
                    </>
                  )}
                  {dupeStep !== 'idle' && (
                    <button type="button" className={styles.simReset} onClick={resetDupe}>
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <ol className={styles.traceList}>
                <li
                  className={`${styles.traceGold} ${
                    dupeStep === 'crashed' && doubleSpendBlocked ? styles.traceActive : ''
                  }`}>
                  <span className={styles.traceTag}>STEP 01 · HOLD</span>
                  <p>
                    500g is reserved on the player before the clan decides — any concurrent spend of
                    those same funds is rejected immediately.
                  </p>
                </li>
                <li
                  className={`${styles.traceServer} ${
                    dupeStep === 'crashed' && !doubleSpendBlocked ? styles.traceActive : ''
                  }`}>
                  <span className={styles.traceTag}>STEP 02 · DECIDE</span>
                  <p>Clan validates membership and commits the single authoritative decision.</p>
                </li>
                <li
                  className={`${styles.traceServer} ${
                    dupeStep === 'recovered' ? styles.traceActive : ''
                  }`}>
                  <span className={styles.traceTag}>STEP 03 · RETRY</span>
                  <p>
                    Host drops mid-transfer → client retries with op #8f4a → server returns{' '}
                    <code>Duplicate</code> and moves the 500g <strong>once</strong>.
                  </p>
                </li>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>PRE-SHIP CHECK</span>
                  <p>
                    Rules whose payout can fail after a sale is final (like crediting a capped
                    seller purse) are caught before the game ships.
                  </p>
                </li>
              </ol>

              <details className={styles.peekDetails}>
                <summary>Peek at the DonateToClan rule</summary>
                <div className={styles.peekBody}>
                  <p className={styles.peekNote}>
                    <code>me</code> (Player) and <code>c</code> (Clan) are declared with separate
                    owners, so Conjure generates the hold, decision, and retry-safe settlement
                    automatically.
                  </p>
                  <CodeBlock language="conjure">{DONATE_TO_CLAN}</CodeBlock>
                </div>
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
            <span className={styles.panelTag}>SCENARIO 02 · MOBILE CONNECTIVITY &amp; INTEGRITY</span>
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
                <span className={styles.badgeGood}>TRY IT · WITH CONJURE</span>
                <span className={styles.paneSub}>ASHWOOD OUTPOST · +20% CLAN BONUS</span>
              </div>

              {/* Live offline & tamper replay micro-simulator */}
              <div className={styles.simBox} aria-live="polite">
                <div className={styles.simMeters}>
                  <div>
                    <span>DEVICE WALLET ({isOnline ? 'ONLINE' : 'OFFLINE'})</span>
                    <strong className={offlineStep === 'pending_tampered' ? styles.numBad : ''}>
                      {deviceGold.toLocaleString('en-US')} gold
                    </strong>
                    <small>
                      {offlineStep === 'offline' && 'Saved clan pin: +20% battle gold'}
                      {offlineStep === 'pending_honest' && 'Pending local journal (+60g)'}
                      {offlineStep === 'pending_tampered' && 'Edited in memory (+999g forged)'}
                      {offlineStep === 'verified' && 'Matches server · confirmed'}
                      {offlineStep === 'rejected' && 'Rolled back to server balance'}
                    </small>
                  </div>
                  <div>
                    <span>SERVER CONFIRMED</span>
                    <strong>{serverGold.toLocaleString('en-US')} gold</strong>
                    <small>
                      {offlineStep === 'offline' && 'Waiting for reconnect'}
                      {offlineStep === 'pending_honest' && 'Not synced yet'}
                      {offlineStep === 'pending_tampered' && 'Not synced yet'}
                      {offlineStep === 'verified' && 'Replayed rule · confirmed +60g'}
                      {offlineStep === 'rejected' && 'Replay mismatch · cheat denied'}
                    </small>
                  </div>
                </div>

                {(offlineStep === 'verified' || offlineStep === 'rejected') && (
                  <div className={styles.simReceipt}>
                    {offlineStep === 'verified' ? (
                      <span className={styles.receiptGood}>
                        [VERIFIED] Server replayed WinBattle with pin v7 → +60g confirmed once.
                      </span>
                    ) : (
                      <span className={styles.receiptWarn}>
                        [REJECTED] Forged +999g failed replay → reward denied, device rolled back to 100g.
                      </span>
                    )}
                  </div>
                )}

                <div className={styles.simControls}>
                  {offlineStep === 'offline' && (
                    <>
                      <button
                        type="button"
                        className={styles.simPrimary}
                        onClick={() => setOfflineStep('pending_honest')}>
                        Win battle offline (+60g)
                      </button>
                      <button
                        type="button"
                        className={styles.simDanger}
                        onClick={() => setOfflineStep('pending_tampered')}>
                        Tamper journal (+999g)
                      </button>
                    </>
                  )}
                  {(offlineStep === 'pending_honest' || offlineStep === 'pending_tampered') && (
                    <button
                      type="button"
                      className={styles.simPrimary}
                      onClick={() =>
                        setOfflineStep(
                          offlineStep === 'pending_honest' ? 'verified' : 'rejected',
                        )
                      }>
                      Reconnect &amp; replay on server →
                    </button>
                  )}
                  {offlineStep !== 'offline' && (
                    <button
                      type="button"
                      className={styles.simReset}
                      onClick={() => setOfflineStep('offline')}>
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <ol className={styles.traceList}>
                <li
                  className={`${styles.traceGold} ${offlineStep === 'pending_honest' ? styles.traceActive : ''}`}>
                  <span className={styles.traceTag}>OFFLINE</span>
                  <p>
                    Player wins a battle with their saved <strong>+20%</strong> clan bonus (
                    <code>50 base + 10 clan = +60g</code>). Progress feels instant; actions go into
                    a local journal.
                  </p>
                </li>
                <li
                  className={`${styles.traceServer} ${offlineStep === 'verified' ? styles.traceActive : ''}`}>
                  <span className={styles.traceTag}>RECONNECT</span>
                  <p>
                    Server replays the journal with the same rules and confirms{' '}
                    <strong>+60g</strong> — never pays twice.
                  </p>
                </li>
                <li
                  className={`${styles.traceWire} ${
                    offlineStep === 'pending_tampered' || offlineStep === 'rejected'
                      ? styles.traceActive
                      : ''
                  }`}>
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
            <span className={styles.panelTag}>SCENARIO 03 · LIVE SCREENS &amp; SHARED WALLETS</span>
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
                <span className={styles.badgeGood}>TRY IT · WITH CONJURE</span>
                <span className={styles.paneSub}>
                  <img src={oreImg} alt="" width="14" height="14" /> ASHEN PATHS · SHARED WALLET
                </span>
              </div>

              {/* Live shared-wallet companion micro-simulator */}
              <div className={styles.simBox} aria-live="polite">
                <div className={styles.walletStrip}>
                  <span className={styles.walletVal}>
                    <img src={oreImg} alt="" width="16" height="16" />
                    <strong>{oreLeft} ore</strong> in wallet
                  </span>
                  <span className={styles.walletMeta}>MANUAL REFRESH CALLS: 0</span>
                </div>

                <div className={styles.petRows}>
                  <div
                    className={`${styles.petRow} ${
                      upgradedPet === 'wisp' ? styles.petRowUpdated : ''
                    }`}>
                    <img src={ravenImg} alt="" width="34" height="34" />
                    <div className={styles.petMeta}>
                      <strong>
                        Dusk Raven
                        {upgradedPet === 'wisp' && (
                          <span className={styles.autoTag}>AUTO-UPDATED</span>
                        )}
                      </strong>
                      <small>Level {ravenLv} / 2</small>
                    </div>
                    <button
                      type="button"
                      className={
                        ravenLv === 1 && oreLeft >= 6 ? styles.simPrimary : styles.simDisabled
                      }
                      disabled={ravenLv > 1 || oreLeft < 6}
                      onClick={() => setUpgradedPet('raven')}>
                      {ravenLv > 1 ? 'Max level' : oreLeft >= 6 ? 'Upgrade · 6 ore' : 'Needs 6 ore'}
                    </button>
                  </div>

                  <div
                    className={`${styles.petRow} ${
                      upgradedPet === 'raven' ? styles.petRowUpdated : ''
                    }`}>
                    <img src={wispImg} alt="" width="34" height="34" />
                    <div className={styles.petMeta}>
                      <strong>
                        Astral Wisp
                        {upgradedPet === 'raven' && (
                          <span className={styles.autoTag}>AUTO-UPDATED</span>
                        )}
                      </strong>
                      <small>Level {wispLv} / 2</small>
                    </div>
                    <button
                      type="button"
                      className={
                        wispLv === 1 && oreLeft >= 5 ? styles.simPrimary : styles.simDisabled
                      }
                      disabled={wispLv > 1 || oreLeft < 5}
                      onClick={() => setUpgradedPet('wisp')}>
                      {wispLv > 1 ? 'Max level' : oreLeft >= 5 ? 'Upgrade · 5 ore' : 'Needs 5 ore'}
                    </button>
                  </div>
                </div>

                <div className={styles.simControls}>
                  <span className={upgradedPet ? styles.simVerdictGood : styles.simHint}>
                    {upgradedPet === 'raven'
                      ? 'Dusk Raven upgraded · Astral Wisp auto-disabled (only 2 ore left).'
                      : upgradedPet === 'wisp'
                        ? 'Astral Wisp upgraded · Dusk Raven auto-disabled (only 3 ore left).'
                        : 'Upgrade either companion — watch the other row update by itself.'}
                  </span>
                  {upgradedPet && (
                    <button
                      type="button"
                      className={styles.simReset}
                      onClick={() => setUpgradedPet(null)}>
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>SHARED WALLET</span>
                  <p>
                    Both companion rows read the same wallet. When ore drops, only affected rows
                    recompute — no presenter wires manual refresh callbacks.
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>SHARED STOCK</span>
                  <p>
                    Buying a Rune Shard with gold automatically updates the gem pack drawing from
                    the same shelf across tabs.
                  </p>
                </li>
              </ol>

              <div className={styles.paneLinks}>
                <Link to="/demos#companions">Try full companion demo →</Link>
                <Link to="/demos#reactive-ui">Try multi-currency shop →</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 04: ECONOMY & FORMULA BUGS */}
      {active === 'verifier' && (
        <div
          className={styles.panel}
          role="tabpanel"
          id="prob-panel-verifier"
          aria-labelledby="prob-tab-verifier">
          <div className={styles.panelHead}>
            <span className={styles.panelTag}>SCENARIO 04 · PRE-SHIP VERIFICATION</span>
            <h3>One missing debit or formula overflow slips past QA into live</h3>
          </div>

          <div className={styles.compareGrid}>
            <div className={styles.breaksPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeBad}>WHAT BREAKS TODAY</span>
                <span className={styles.paneSub}>3 SILENT LIVE-OPS FAILURES</span>
              </div>
              <ul className={styles.failureList}>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Unbounded reward faucets</strong>
                    <p>
                      One command out of 500 forgets to debit an entitlement ticket → players loop
                      it for infinite gold before anyone notices.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Late-progression overflows &amp; divide-by-zero</strong>
                    <p>
                      Formulas look fine on level-10 test saves, then crash or wrap when a high-tier
                      player or zero-sized config hits production.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.failCode}>[!]</span>
                  <div>
                    <strong>Blind balance patches</strong>
                    <p>
                      Editing a price sheet in a 74-file game without knowing which commands and
                      UI screens break — or whether it can hot-reload safely.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.solvedPane}>
              <div className={styles.paneHeader}>
                <span className={styles.badgeGood}>TRY IT · WITH CONJURE</span>
                <span className={styles.paneSub}>ASHEN PATHS · 503-COMMAND RUN</span>
              </div>

              <div className={styles.simBox} aria-live="polite">
                <div className={styles.walletStrip}>
                  <span className={styles.walletVal}>
                    <img src={goldImg} alt="" width="16" height="16" />
                    <strong>ProdOpenIdleHourChest</strong>
                  </span>
                  <span className={styles.walletMeta}>
                    {chestPatched ? 'EXIT 0 · 0 EXPLOITS' : 'EXIT 3 · ARBITRAGE LOOP (3.10s)'}
                  </span>
                </div>

                <div className={styles.simControls}>
                  <span className={chestPatched ? styles.simVerdictGood : styles.simHint}>
                    {chestPatched
                      ? 'Fixed: consumes 1 entitlement ticket on step 1 → pre-fix attack refused on step 2 (reproduced = false).'
                      : 'Bug found: 2-step cycle 0 → 600 → 1,200 Gold (+600g net per call, zero cost).'}
                  </span>
                  <button
                    type="button"
                    className={chestPatched ? styles.simReset : styles.simPrimary}
                    onClick={() => setChestPatched(v => !v)}>
                    {chestPatched ? 'Revert to buggy rule' : 'Apply debit fix & re-check'}
                  </button>
                </div>
              </div>

              <ol className={styles.traceList}>
                <li className={styles.traceGold}>
                  <span className={styles.traceTag}>FORMULA PROOFS</span>
                  <p>
                    <code>infer-bounds</code> checked 509 sites in Ashen and caught 48 real bugs
                    (including a live <code>DivisionByZero</code> and <code>Int64 → Int32</code>{' '}
                    cast overflows) — 79/79 witnesses verified by exact replay.
                  </p>
                </li>
                <li className={styles.traceServer}>
                  <span className={styles.traceTag}>PATCH IMPACT</span>
                  <p>
                    <code>content-diff</code> classifies balance patches (<code>HotReloadSafe</code>
                    ) and lists every affected command and view before publishing.
                  </p>
                </li>
              </ol>

              <div className={styles.paneLinks}>
                <Link to="/demos#pre-ship-verifier">Try full pre-ship verifier demo →</Link>
                <Link to="/articles/proving-a-500-command-rpg-economy">Read Ashen case study →</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
