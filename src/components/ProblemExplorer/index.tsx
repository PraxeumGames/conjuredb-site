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
type DupeStep = 'idle' | 'crashed' | 'recovered';
type OfflineStep = 'offline' | 'pending_honest' | 'pending_tampered' | 'verified' | 'rejected';
type StackView = 'conjure' | 'traditional';

const TABS: {id: ProblemId; num: string; label: string; sub: string}[] = [
  {id: 'dupes', num: '01', label: 'DUPES & CRASHES', sub: 'TRANSFERS & PAYOUTS'},
  {id: 'offline', num: '02', label: 'OFFLINE & ANTI-CHEAT', sub: 'SIGNAL VS. TAMPERING'},
  {id: 'ui', num: '03', label: 'STALE UI & SPAGHETTI', sub: 'SHARED STATE ON SCREEN'},
  {id: 'plumbing', num: '04', label: 'PLUMBING & LOCK-IN', sub: 'BOILERPLATE & HOSTING'},
];

const STACK_ROWS = [
  {
    area: 'Metagame rules',
    traditional: 'Written twice (Unity C# + server code) and kept in sync manually on every patch.',
    conjure: 'Defined once per feature module; both Unity client and server run the same rules.',
  },
  {
    area: 'Offline & anti-cheat',
    traditional: 'Either block offline play or maintain custom replay/validation handlers per feature.',
    conjure: 'Local journal runs offline immediately; server replays actions and rejects tampering.',
  },
  {
    area: 'Hosting & scaling cost',
    traditional: 'Managed cloud bills grow per concurrent player, inside a runtime you cannot modify.',
    conjure: 'Self-hosted .NET / Orleans + Postgres + object snapshots on servers you own. No per-CCU tax.',
  },
  {
    area: 'Combat, UI & auth',
    traditional: 'Often coupled to backend SDKs or split across fragile global manager singletons.',
    conjure: 'Rendering, combat feel, UI layout, sign-in, and payments stay in ordinary C#.',
  },
] as const;

export default function ProblemExplorer(): ReactNode {
  const [active, setActive] = useState<ProblemId>('dupes');

  // Tab 01 live crash-recovery micro-sim
  const [dupeStep, setDupeStep] = useState<DupeStep>('idle');
  // Tab 02 live offline & tamper micro-sim
  const [offlineStep, setOfflineStep] = useState<OfflineStep>('offline');
  // Tab 03 live companion shared-wallet micro-sim
  const [upgradedPet, setUpgradedPet] = useState<'raven' | 'wisp' | null>(null);
  // Tab 04 stack toggle
  const [stackView, setStackView] = useState<StackView>('conjure');

  const oreImg = useBaseUrl('/img/ashen-ore.webp');
  const goldImg = useBaseUrl('/img/clan-treasury/gold.webp');
  const ravenImg = useBaseUrl('/img/dusk-raven.webp');
  const wispImg = useBaseUrl('/img/astral-wisp.webp');

  // Derived values for Tab 01
  const playerGold = dupeStep === 'idle' ? 200 : 100;
  const clanTreasury = dupeStep === 'idle' ? 1000 : 1100;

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
                <span className={styles.badgeGood}>TRY IT · WITH CONJURE</span>
                <span className={styles.paneSub}>
                  <img src={goldImg} alt="" width="14" height="14" /> DONATE 100G → IRONWOOD CLAN
                </span>
              </div>

              {/* Live crash-recovery micro-simulator */}
              <div className={styles.simBox} aria-live="polite">
                <div className={styles.simMeters}>
                  <div>
                    <span>PLAYER AVAILABLE</span>
                    <strong>{playerGold} gold</strong>
                    <small>
                      {dupeStep === 'idle'
                        ? 'Ready to spend'
                        : dupeStep === 'crashed'
                          ? '100g held · cannot double-spend'
                          : 'Debited once'}
                    </small>
                  </div>
                  <div>
                    <span>CLAN TREASURY</span>
                    <strong>{clanTreasury.toLocaleString('en-US')} gold</strong>
                    <small>
                      {dupeStep === 'idle'
                        ? 'Awaiting transfer'
                        : dupeStep === 'crashed'
                          ? 'Decision committed · host dropped reply'
                          : 'Credited once · op #8f4a'}
                    </small>
                  </div>
                </div>

                <div className={styles.simControls}>
                  {dupeStep === 'idle' && (
                    <button
                      type="button"
                      className={styles.simPrimary}
                      onClick={() => setDupeStep('crashed')}>
                      Donate 100g (drop host mid-flight) →
                    </button>
                  )}
                  {dupeStep === 'crashed' && (
                    <button
                      type="button"
                      className={styles.simPrimary}
                      onClick={() => setDupeStep('recovered')}>
                      Retry same request (op #8f4a) →
                    </button>
                  )}
                  {dupeStep === 'recovered' && (
                    <span className={styles.simVerdictGood}>
                      SERVER RETURNED Duplicate · MOVED ONCE (0 LOST, 0 DUPED)
                    </span>
                  )}
                  {dupeStep !== 'idle' && (
                    <button
                      type="button"
                      className={styles.simReset}
                      onClick={() => setDupeStep('idle')}>
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <ol className={styles.traceList}>
                <li
                  className={`${styles.traceGold} ${dupeStep === 'crashed' ? styles.traceActive : ''}`}>
                  <span className={styles.traceTag}>STEP 01</span>
                  <p>
                    Gold is reserved on the player before the clan decides — it cannot be
                    double-spent while the request is in flight.
                  </p>
                </li>
                <li
                  className={`${styles.traceServer} ${dupeStep === 'crashed' ? styles.traceActive : ''}`}>
                  <span className={styles.traceTag}>STEP 02</span>
                  <p>Clan validates membership and commits the decision.</p>
                </li>
                <li
                  className={`${styles.traceServer} ${dupeStep === 'recovered' ? styles.traceActive : ''}`}>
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
                  {offlineStep === 'verified' && (
                    <span className={styles.simVerdictGood}>
                      VERIFIED · +60G CONFIRMED (NEVER PAID TWICE)
                    </span>
                  )}
                  {offlineStep === 'rejected' && (
                    <span className={styles.simVerdictBad}>
                      REJECTED · +999G FAILED REPLAY, DEVICE ROLLED BACK
                    </span>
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
                  className={`${styles.traceWire} ${offlineStep === 'pending_tampered' || offlineStep === 'rejected' ? styles.traceActive : ''}`}>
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
                  <div className={styles.petRow}>
                    <img src={ravenImg} alt="" width="34" height="34" />
                    <div className={styles.petMeta}>
                      <strong>Dusk Raven</strong>
                      <small>Level {ravenLv} / 2</small>
                    </div>
                    <button
                      type="button"
                      className={ravenLv === 1 && oreLeft >= 6 ? styles.simPrimary : styles.simDisabled}
                      disabled={ravenLv > 1 || oreLeft < 6}
                      onClick={() => setUpgradedPet('raven')}>
                      {ravenLv > 1 ? 'Max level' : oreLeft >= 6 ? 'Upgrade · 6 ore' : 'Needs 6 ore'}
                    </button>
                  </div>

                  <div className={styles.petRow}>
                    <img src={wispImg} alt="" width="34" height="34" />
                    <div className={styles.petMeta}>
                      <strong>Astral Wisp</strong>
                      <small>Level {wispLv} / 2</small>
                    </div>
                    <button
                      type="button"
                      className={wispLv === 1 && oreLeft >= 5 ? styles.simPrimary : styles.simDisabled}
                      disabled={wispLv > 1 || oreLeft < 5}
                      onClick={() => setUpgradedPet('wisp')}>
                      {wispLv > 1 ? 'Max level' : oreLeft >= 5 ? 'Upgrade · 5 ore' : 'Needs 5 ore'}
                    </button>
                  </div>
                </div>

                <div className={styles.simControls}>
                  <span className={upgradedPet ? styles.simVerdictGood : styles.simHint}>
                    {upgradedPet === 'raven'
                      ? 'DUSK RAVEN UPGRADED · ASTRAL WISP AUTO-DISABLED (ONLY 2 ORE LEFT)'
                      : upgradedPet === 'wisp'
                        ? 'ASTRAL WISP UPGRADED · DUSK RAVEN AUTO-DISABLED (ONLY 3 ORE LEFT)'
                        : 'Upgrade either companion — watch the other button update by itself.'}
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
                <span className={styles.badgeGood}>COMPARE ARCHITECTURE</span>
                <div className={styles.stackSwitch} role="group" aria-label="Compare stack">
                  <button
                    type="button"
                    aria-pressed={stackView === 'conjure'}
                    onClick={() => setStackView('conjure')}>
                    With Conjure
                  </button>
                  <button
                    type="button"
                    aria-pressed={stackView === 'traditional'}
                    onClick={() => setStackView('traditional')}>
                    Traditional
                  </button>
                </div>
              </div>

              <ol className={styles.traceList} aria-live="polite">
                {STACK_ROWS.map((row, idx) => (
                  <li
                    key={row.area}
                    className={
                      stackView === 'traditional'
                        ? styles.traceWire
                        : idx % 2 === 0
                          ? styles.traceGold
                          : styles.traceServer
                    }>
                    <span className={styles.traceTag}>{row.area}</span>
                    <p>{stackView === 'conjure' ? row.conjure : row.traditional}</p>
                  </li>
                ))}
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
