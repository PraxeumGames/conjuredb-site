import type {ReactNode} from 'react';
import type {ChapterId} from './tourData';
import styles from './styles.module.css';

type DockProps = {
  chapter: ChapterId;
  chestFixed: boolean;
  walletGold: number;
  patchPct: 0 | 25;
};

export function LiveDock({chapter, chestFixed, walletGold, patchPct}: DockProps): ReactNode {
  if (chapter === 'currencies') {
    return (
      <div className={styles.dockBody}>
        <div className={styles.dockHead}>
          <span>COMPILED RUNTIME · CurrencyConfig → O(1) array</span>
          <span className={styles.tagGold}>@id dense + @currency</span>
        </div>
        <div className={styles.dockCurrRow}>
          {[
            {slot: '[0]', name: 'Gold', cap: '10^12'},
            {slot: '[1]', name: 'Gems', cap: '10^8'},
            {slot: '[2]', name: 'Energy', cap: '120'},
            {slot: '[3]', name: 'WinterToken', cap: '50k', isNew: true},
          ].map(c => (
            <div key={c.name} className={c.isNew ? styles.currPillNew : styles.currPill}>
              <small>{c.slot}</small>
              <strong>{c.name}</strong>
              <span>cap {c.cap}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chapter === 'exploit') {
    return (
      <div className={styles.dockBody}>
        <div className={styles.dockHead}>
          <span>PRE-SHIP CHECK · conjure-tools verify-economy</span>
          <span className={chestFixed ? styles.tagGold : styles.tagBad}>
            {chestFixed ? 'EXIT 0 · 0 EXPLOITS' : 'EXIT 3 · GOLD LOOP (3.1s)'}
          </span>
        </div>
        {!chestFixed ? (
          <div className={styles.dockAlertBad}>
            <strong>2-step exploit reproduced:</strong>{' '}
            <code>OpenIdleChest(1)</code> twice → Gold <code>0 → 600 → 1,200</code> (ChestTicket
            stays <code>1</code>).
          </div>
        ) : (
          <div className={styles.dockAlertGood}>
            <strong>Old attack blocked on step 2:</strong> Step 1 spends ticket (<code>1 → 0</code>
            , Gold <code>+600</code>); step 2 refused with <code>NoTicket</code>.
          </div>
        )}
      </div>
    );
  }

  if (chapter === 'ui-invariant') {
    const canAfford = walletGold >= 400;
    return (
      <div className={styles.dockBody}>
        <div className={styles.dockHead}>
          <span>UNITY UI PREVIEW · 0 live DB writes</span>
          <span className={styles.tagServer}>invariant GearResetConservation ✓</span>
        </div>
        <div className={styles.dockPreviewRow}>
          <div className={styles.dockGear}>
            <strong>Ashblade · Lv {canAfford ? '1 → 2' : '1'}</strong>
            <small>
              Wallet: {walletGold}g {canAfford ? `→ ${walletGold - 400}g (preview)` : '(needs 400g)'}
            </small>
          </div>
          <span className={canAfford ? styles.uiBtnOn : styles.uiBtnOff}>
            {canAfford ? 'Upgrade · 400g' : 'InsufficientGold'}
          </span>
        </div>
      </div>
    );
  }

  // chapter === 'clan-liveops'
  const cost = patchPct === 25 ? 500 : 400;
  return (
    <div className={styles.dockBody}>
      <div className={styles.dockHead}>
        <span>SERVER ESCROW + LIVEOPS CONTENT-DIFF</span>
        <span className={styles.tagGold}>HotReloadSafe ✓</span>
      </div>
      <div className={styles.dockClanGrid}>
        <div className={styles.dockMiniCard}>
          <small>DONATE TO CLAN</small>
          <strong>Hold → Decide → Obligate</strong>
          <span>Crash-safe · 0 dupes</span>
        </div>
        <div className={styles.dockMiniCard}>
          <small>GOLDCOST PATCH ({patchPct === 25 ? '+25%' : 'BASE'})</small>
          <strong>400g → {cost}g · 2 units hit</strong>
          <span>UpgradeGear · GearUpgradeCard</span>
        </div>
      </div>
    </div>
  );
}
