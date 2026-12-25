// Companion upgrades: two companions read one wallet, so upgrading one changes
// what the other can afford.
import {useState, type ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import styles from './styles.module.css';

const COMPANIONS = [
  {name: 'Dusk Raven', image: 'dusk-raven', cost: 6, level: 1, maxLevel: 2},
  {name: 'Astral Wisp', image: 'astral-wisp', cost: 5, level: 1, maxLevel: 2},
  {name: 'Ember Cub', image: 'ember_cub', cost: 4, level: null, maxLevel: 3},
  {name: 'Verdant Stag', image: 'verdant_stag', cost: 4, level: 3, maxLevel: 3},
] as const;

function upgradeState(level: number | null, maxLevel: number, ore: number, cost: number) {
  if (level === null) return 'Unbonded';
  if (level >= maxLevel) return 'AtCap';
  return ore >= cost ? 'Ready' : 'InsufficientResources';
}

const COMPANION_ELIGIBILITY = `materialized view PetBondDetail {
    CatalogId: int
    Level: int
    Bonded: bool
    UpgradeState: PetBondAvailability
    CanBondUp: bool

    @@identity(fields: [CatalogId])
} = from PetBondCard card
    | left join WalletRow wallet (card.WalletId == wallet.Id)
    | derive {
        owned = card.OwnedId != null,
        belowCap = card.Level < card.MaxLevel,
        canPay = wallet.Id != null
            && (wallet.Gold ?? -1) >= card.Gold
            && (wallet.Ore ?? -1) >= card.Ore
    }
    | select {
        card.CatalogId,
        card.Level,
        Bonded = owned,
        UpgradeState = !owned ? PetBondAvailability.Unbonded
            : (!belowCap ? PetBondAvailability.AtCap
                : (canPay ? PetBondAvailability.Ready
                    : PetBondAvailability.InsufficientResources)),
        CanBondUp = owned && belowCap && canPay
    }`;

const COMPANION_ROSTER = `reactive query WatchPetRosterCards() -> PetBondDetail[] {
    from PetBondDetail card
    | sort card.CatalogId
}`;

const COMPANION_COMMAND = `command UpgradePetIntent(petId: int) -> int (kind: local) {
    require PetRow pet (pet.Id == @petId) else MissingPet
    let quote = from PetUpgradeTerms terms
        | filter terms.CatalogId == pet.CatalogId && terms.Level == pet.Level
        | single else MissingPetConfig
    require pet.Level < quote.MaxLevel else LevelCapReached
    require WalletRow wallet (wallet.Id == 1) else MissingWallet
    require wallet.Gold >= quote.Gold else InsufficientGold
    require wallet.Ore >= quote.Ore else InsufficientOre
    if quote.Gold != 0 || quote.Ore != 0 {
        update wallet { Gold -= quote.Gold, Ore -= quote.Ore }
    }
    let nextLevel = pet.Level + 1
    update pet { Level = nextLevel, Revision += 1 }
    return nextLevel
}`;

const COMPANION_UNITY = `bindings.BindQueryRows(
    () => _bondedOnly, _app.Store.WatchPetRosterCards, _view.Pets,
    AshenContracts.PetRosterRow.Asset(), static row => row.CatalogId,
    BindPet, OnCards);

// In the row renderer, only the action needs this flag:
view.Action.SetEnabled(row.CanBondUp);`;

function UpgradeSource(): ReactNode {
  return (
    <div className={styles.sourcePanel}>
      <div className={styles.sourceHeader}>
        <h3>How Ashen implements companion upgrades</h3>
      </div>
      <Tabs className={styles.sourceTabs} queryString="companion-source">
        <TabItem value="availability" label="Availability">
          <p className={styles.sourceNote}>Each row is keyed by companion and joined to its wallet. Ashen checks ownership, level cap and both currencies. In the demo, spending ore changes <code>canPay</code> for both companions.</p>
          <CodeBlock language="conjure" title="PetBondDetail · fields used in this demo">{COMPANION_ELIGIBILITY}</CodeBlock>
        </TabItem>
        <TabItem value="upgrade" label="Upgrade">
          <p className={styles.sourceNote}>The command checks the price, spends the ore and raises the selected companion’s level.</p>
          <CodeBlock language="conjure" title="UpgradePetIntent · companion upgrade rule">{COMPANION_COMMAND}</CodeBlock>
        </TabItem>
        <TabItem value="unity" label="Unity">
          <p className={styles.sourceNote}>Unity subscribes to the roster. The template applies the unbonded style from the row’s <code>Bonded</code> flag. The upgrade button uses <code>CanBondUp</code>, so it also responds to an empty wallet or the level cap.</p>
          <CodeBlock language="conjure" title="WatchPetRosterCards · reactive query">{COMPANION_ROSTER}</CodeBlock>
          <CodeBlock language="csharp" title="PetScreen · roster and button bindings">{COMPANION_UNITY}</CodeBlock>
          <CodeBlock language="markup" title="AshenPetRosterRow.uxml · card state and tooltip">{`<kit:UiPanel class="hub-row hub-card-cell"
    class-when="hub-unbonded: !Bonded">
    <!-- Portrait and labels omitted -->
    <kit:UiButton name="hub-row-action" class="game-button hub-row-action hub-hold"
        picking-mode="Ignore" text="{Loc pet.bond.action}"
        tooltip="{Loc pet.upgrade-hint, KeyPath=UpgradeState, Args=Gold Ore}" />
</kit:UiPanel>`}</CodeBlock>
        </TabItem>
      </Tabs>
    </div>
  );
}

export default function CompanionDemo(): ReactNode {
  useBrokenLinks().collectAnchor('companions');
  const [selected, setSelected] = useState<number | null>(null);
  const upgraded = selected === null ? null : COMPANIONS[selected];
  const ore = 8 - (upgraded?.cost ?? 0);
  const rows = COMPANIONS.map((pet, i) => {
    const level = pet.level === null ? null : pet.level + Number(selected === i);
    return {...pet, level, state: upgradeState(level, pet.maxLevel, ore, pet.cost)};
  });
  const imageBase = useBaseUrl('/img/');
  return (
    <section id="companions" className={`cdb-section ${styles.companions}`} aria-labelledby="companion-title">
      <div className="container">
        <div className={styles.demoHead}>
          <div>
            <span className="cdb-kicker">04 · Companion upgrades · Ashen Paths</span>
            <h2 id="companion-title">Two companions share the last of your ore.</h2>
          </div>
          <p>
            Upgrade the raven or the wisp. Its level rises and the ore is spent. The other upgrade
            now costs more than you have left — and updates itself automatically.
          </p>
        </div>

        <div className={styles.demoPanel}>
          <Tabs className={styles.demoTabs} defaultValue="play" queryString="companions">
            <TabItem value="play" label="Try it">
              <div className={styles.playGrid}>
                <div className={styles.roster}>
                  <div className={styles.rosterHead}>
                    <strong>Companions</strong>
                    <span className={styles.wallet}>
                      Wallet · <img src={imageBase + 'ashen-ore.webp'} width="24" height="24" alt="" /> {ore} ore
                    </span>
                  </div>
                  <div className={styles.cards}>
                    {rows.map((pet, i) => (
                      <article key={pet.name} className={styles.pet} data-state={pet.state}>
                        <div className={styles.portrait}>
                          <img src={imageBase + pet.image + '.webp'} alt="" width="410" height="410" />
                        </div>
                        <div className={styles.petInfo}>
                          <h3>{pet.name}</h3>
                          <p>{pet.level === null ? 'Not bonded' : `Level ${pet.level} / ${pet.maxLevel}`}</p>
                          <button
                            type="button"
                            disabled={pet.state !== 'Ready'}
                            aria-label={
                              pet.state === 'Ready'
                                ? `Upgrade ${pet.name} for ${pet.cost} ore`
                                : undefined
                            }
                            onClick={() => setSelected(i)}>
                            {pet.state === 'Unbonded' ? (
                              'Locked'
                            ) : pet.state === 'AtCap' ? (
                              'Max level'
                            ) : (
                              <>
                                {pet.state === 'Ready' ? 'Upgrade' : 'Needs'}
                                <img src={imageBase + 'ashen-ore.webp'} width="20" height="20" alt="" />
                                {pet.cost} ore
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className={styles.result}>
                    <span aria-live="polite">
                      {upgraded
                        ? `${upgraded.name} reached level 2. Only ${ore} ore remain.`
                        : 'Enough ore for either upgrade.'}
                    </span>
                    <button type="button" disabled={!upgraded} onClick={() => setSelected(null)}>
                      Reset
                    </button>
                  </div>
                </div>

                <aside className={styles.explainPane}>
                  <span className={styles.explainTag}>WHY THE OTHER BUTTON CHANGES</span>
                  <h3>One shared wallet, zero refresh callbacks</h3>
                  <p>
                    Both companion rows read the same wallet. When the balance drops, Conjure
                    updates only the affected rows automatically — without manual refresh callbacks
                    or event-bus wiring.
                  </p>
                  <p>
                    Switch to the <strong>Code</strong> tab above to inspect the actual{' '}
                    <em>Ashen Paths</em> rule, view, and Unity UI binding.
                  </p>
                </aside>
              </div>
            </TabItem>
            <TabItem value="code" label="Code">
              <UpgradeSource />
            </TabItem>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
