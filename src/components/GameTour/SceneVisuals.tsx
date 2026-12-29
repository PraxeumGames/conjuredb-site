import type {ReactNode} from 'react';
import type {SceneId} from './scenes';
import styles from './styles.module.css';

export function SceneVisual({scene, beat}: {scene: SceneId; beat: number}): ReactNode {
  switch (scene) {
    case 'currencies':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>CONTENT CONFIG → GENERATED RUNTIME</div>
          <div className={styles.currencyStack}>
            {[
              {slot: '[0]', name: 'Gold', group: 'Soft', cap: '10^12'},
              {slot: '[1]', name: 'Gems', group: 'Hard', cap: '10^8'},
              {slot: '[2]', name: 'Energy', group: 'Ticket', cap: '120'},
              {slot: '[3]', name: 'WinterToken', group: 'Event · LiveOps JSON', cap: '50,000', fresh: true},
            ].map(c => (
              <div
                key={c.name}
                className={`${styles.currRow} ${c.fresh ? styles.currRowFresh : ''}`}>
                <span className={`${styles.slotBadge} ${beat >= 1 ? styles.slotActive : ''}`}>
                  {beat >= 1 ? `array${c.slot}` : 'row'}
                </span>
                <div className={styles.currInfo}>
                  <strong>{c.name}</strong>
                  <small>{c.group}</small>
                </div>
                <span className={`${styles.capPill} ${beat >= 2 ? styles.capActive : ''}`}>
                  cap: {c.cap}
                </span>
              </div>
            ))}
          </div>
          <div className={styles.visFooter}>
            {beat === 0 && 'LiveOps adds WinterToken in config — 0 schema edits'}
            {beat === 1 && '@@dense verified at load → flat O(1) array lookup'}
            {beat >= 2 && '@range(...MaxCap) enforces every currency’s own cap'}
          </div>
        </div>
      );

    case 'aliases':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>MAGIC IDS → TYPED ENTITY ALIASES</div>
          <div className={styles.aliasGrid}>
            {[
              {old: 'Currency(id == 1)', next: 'Gold', kind: 'Currency'},
              {old: 'Currency(id == 2)', next: 'Gems', kind: 'Currency'},
              {old: 'Currency(id == 1001)', next: 'ChestTicket', kind: 'Item / Ticket'},
              {old: 'Counter("daily_chests")', next: 'DailyChests', kind: 'Counter'},
            ].map(a => (
              <div key={a.next} className={styles.aliasRow}>
                <span className={`${styles.aliasOld} ${beat >= 1 ? styles.struck : ''}`}>
                  {a.old}
                </span>
                <span className={styles.aliasArrow} aria-hidden="true">→</span>
                <span className={`${styles.aliasNew} ${beat >= 1 ? styles.aliasNewOn : ''}`}>
                  <strong>{a.next}</strong>
                  <small>{a.kind}</small>
                </span>
              </div>
            ))}
          </div>
          <div className={`${styles.statusStrip} ${beat >= 2 ? styles.statusGood : ''}`}>
            {beat < 2 ? 'Resolving typed entity selectors...' : 'LOAD FACT ✓ · All 4 config keys verified at startup'}
          </div>
        </div>
      );

    case 'exploit':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>PRE-SHIP VERIFIER // OpenIdleChest</div>
          <div className={styles.exploitBox}>
            <div className={styles.meterRow}>
              <div className={`${styles.meter} ${beat === 1 ? styles.meterBad : beat >= 2 ? styles.meterGood : ''}`}>
                <small>PLAYER GOLD</small>
                <strong>{beat === 0 ? '0' : beat === 1 ? '1,200' : '600'}</strong>
                <span>{beat === 1 ? '+600 / loop ∞' : beat >= 2 ? 'capped at 1 open' : 'initial'}</span>
              </div>
              <div className={`${styles.meter} ${beat >= 2 ? styles.meterGood : ''}`}>
                <small>CHEST TICKETS</small>
                <strong>{beat >= 2 ? '0' : '1'}</strong>
                <span>{beat >= 2 ? '1 → 0 spent' : 'never debited!'}</span>
              </div>
            </div>

            <div className={styles.traceSteps}>
              <div className={`${styles.tStep} ${beat >= 1 ? styles.tStepShow : ''}`}>
                <span>01</span>
                <strong>OpenIdleChest(1)</strong>
                <em>{beat >= 2 ? 'Gold +600 · Ticket 1 → 0' : 'Gold 0 → 600'}</em>
              </div>
              <div
                className={`${styles.tStep} ${beat >= 1 ? styles.tStepShow : ''} ${
                  beat === 1 ? styles.tStepBad : beat >= 2 ? styles.tStepGood : ''
                }`}>
                <span>02</span>
                <strong>OpenIdleChest(1)</strong>
                <em>{beat >= 2 ? 'REFUSED: NoTicket ✓' : 'Gold 600 → 1,200 · EXPLOIT!'}</em>
              </div>
            </div>
          </div>
          <div
            className={`${styles.statusStrip} ${
              beat === 1 ? styles.statusBad : beat >= 2 ? styles.statusGood : ''
            }`}>
            {beat === 0 && 'Scanning command transitions...'}
            {beat === 1 && 'EXIT 3 (3.1s) · Infinite Gold Loop — minimal 2-step witness saved'}
            {beat >= 2 && 'EXIT 0 · 1-line fix applied — old exploit blocked on step 2'}
          </div>
        </div>
      );

    case 'conservation':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>CONSERVATION LAW // GearResetConservation</div>
          <div className={styles.balanceFlow}>
            <div className={styles.balNode}>
              <small>GOLD WALLET</small>
              <strong>{beat === 0 ? '600g' : beat === 1 ? '200g' : '580g'}</strong>
              <span>{beat === 0 ? 'before upgrade' : beat === 1 ? '-400g upgrade' : '+380g (95% refund)'}</span>
            </div>
            <div className={styles.balArrow}>{beat === 1 ? '→ 400g →' : beat >= 2 ? '← 380g ←' : '↔'}</div>
            <div className={styles.balNode}>
              <small>GEAR INVESTED</small>
              <strong>{beat === 0 ? '0g' : beat === 1 ? '400g' : '0g'}</strong>
              <span>{beat >= 2 ? 'origin: tracked ✓' : 'PlayerGear row'}</span>
            </div>
          </div>
          <div className={`${styles.eqBox} ${beat >= 1 ? styles.eqGood : ''}`}>
            <code>delta(Gold) + delta(InvestedGold) = {beat === 0 ? '0' : beat === 1 ? '0' : '-20'} &lt;= 0 ✓</code>
          </div>
          <div className={styles.visFooter}>
            {beat === 0 && '@@unique + @@dense → single O(1) config lookup'}
            {beat === 1 && 'Upgrade transfers 400g into InvestedGold (net = 0)'}
            {beat >= 2 && 'Reset refunds 95% (net = -20g) · Refund lineage preserved'}
          </div>
        </div>
      );

    case 'preview':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>UNITY UI CARD · ZERO DUPLICATED GUARDS</div>
          <div className={styles.gameCard}>
            <div className={styles.gameCardTop}>
              <div>
                <strong>Ashblade</strong>
                <small>
                  Level {beat === 1 ? '1 → 2 (preview)' : '1 / 10'}
                </small>
              </div>
              <span className={styles.walletChip}>
                Wallet: {beat >= 2 ? '200g' : beat === 1 ? '600g → 200g' : '600g'}
              </span>
            </div>
            <div className={styles.previewBadge}>
              {beat === 0 && 'CanUpgrade = availability UpgradeGear(id)'}
              {beat === 1 && 'Preview() → 2 row diffs · 0 live DB writes'}
              {beat >= 2 && 'Refused: InsufficientGold · button auto-disabled'}
            </div>
            <div
              className={`${styles.fakeUnityBtn} ${
                beat >= 2 ? styles.fakeUnityBtnOff : styles.fakeUnityBtnOn
              }`}>
              {beat >= 2 ? 'Insufficient Gold (needs 400g)' : 'Upgrade · 400 Gold'}
            </div>
          </div>
        </div>
      );

    case 'escrow':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>AUTOMATIC 3-STAGE ESCROW · DonateToClan(500g)</div>
          <div className={styles.escrowTrack}>
            <div className={`${styles.escrowNode} ${beat >= 0 ? styles.escrowOn : ''}`}>
              <span>01 · HOLD</span>
              <strong>Player</strong>
              <small>{beat === 0 ? '500g held' : beat === 1 ? 'locked safely' : '500g settled'}</small>
            </div>
            <div className={`${styles.escrowMid} ${beat === 1 ? styles.escrowCrash : ''}`}>
              {beat === 1 ? '⚡ CRASH' : '→'}
            </div>
            <div className={`${styles.escrowNode} ${beat >= 1 ? styles.escrowServer : ''}`}>
              <span>02 · DECIDE</span>
              <strong>Clan Grain</strong>
              <small>{beat >= 1 ? '+500g committed' : 'waiting...'}</small>
            </div>
            <div className={styles.escrowMid}>→</div>
            <div className={`${styles.escrowNode} ${beat >= 2 ? styles.escrowOn : ''}`}>
              <span>03 · OBLIGATE</span>
              <strong>Settle</strong>
              <small>{beat >= 2 ? 'deducted once ✓' : 'pending'}</small>
            </div>
          </div>
          <div className={`${styles.statusStrip} ${beat >= 2 ? styles.statusGood : beat === 1 ? styles.statusBad : ''}`}>
            {beat === 0 && 'Hold prevents double-spend while request is in flight'}
            {beat === 1 && 'Node crashed mid-transfer — retry carries same op ID'}
            {beat >= 2 && 'Duplicate retry ignored · Gold moved exactly once'}
          </div>
        </div>
      );

    case 'shop':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>EVENT-DRIVEN DEADLINE · ZERO POLLING</div>
          <div className={styles.shopCard}>
            <div className={styles.clockBar}>
              <span>SERVER CLOCK</span>
              <strong>{beat === 0 ? '11:59:58' : beat === 1 ? '11:59:59' : '12:00:00 (EndAt)'}</strong>
            </div>
            <div className={styles.offerRow}>
              <div>
                <strong>Winter Event Chest</strong>
                <small>Price: 50 WinterTokens (LiveOps currency)</small>
              </div>
              <span className={beat >= 2 ? styles.offerClosed : styles.offerLive}>
                {beat >= 2 ? 'CLOSED' : 'LIVE'}
              </span>
            </div>
            <div className={styles.pollRow}>
              <span>Frames polled: <strong>0</strong></span>
              <span>NextChangeAt events fired: <strong>{beat >= 2 ? '1' : '0'}</strong></span>
            </div>
          </div>
        </div>
      );

    case 'liveops':
      return (
        <div className={styles.visStage}>
          <div className={styles.visTitle}>LIVEOPS PATCH + BUDGETS + OFFLINE TRACE</div>
          <div className={styles.impactCols}>
            <div className={`${styles.impactCard} ${beat >= 0 ? styles.impactOn : ''}`}>
              <span>01 · CONTENT-DIFF</span>
              <strong>HotReloadSafe ✓</strong>
              <small>GoldCost: 400 → 500 (+25%)</small>
            </div>
            <div className={`${styles.impactCard} ${beat >= 1 ? styles.impactServer : ''}`}>
              <span>02 · BLAST RADIUS</span>
              <strong>2 of 503 units</strong>
              <small>UpgradeGear · GearUpgradeCard</small>
            </div>
            <div className={`${styles.impactCard} ${beat >= 2 ? styles.impactOn : ''}`}>
              <span>03 · SERVER &amp; TRACE</span>
              <strong>0 allocs · 0 prod logs</strong>
              <small>Support replays offline to exact line</small>
            </div>
          </div>
        </div>
      );
  }
}
