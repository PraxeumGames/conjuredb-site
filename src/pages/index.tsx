import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import CodeBlock from '@theme/CodeBlock';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import LinkedInContact from '@site/src/components/LinkedInContact';
import styles from './index.module.css';

function Hero(): ReactNode {
  return (
    <header className={styles.hero}>
      <img className={styles.heroArt} src={useBaseUrl('/img/cinderwood-reach.webp')} alt="" fetchPriority="high" />
      <div className={`container ${styles.heroInner}`}>
        <span className={styles.eyebrow}>Game infrastructure for small and mid-size studios</span>
        <h1 className={styles.title}>One set of game rules.<br /><span>Client and server.</span></h1>
        <p className={styles.lead}>Build progression, shops and clans for your Unity game.
          Your team writes each rule once. Conjure turns it into client code and a game server you can host yourself.</p>
        <div className={styles.heroCtas}>
          <Link className="button button--primary button--lg" to="#companions">See one feature in action ↓</Link>
          <Link className="button button--secondary button--lg" to="#tech-demo">Get the tech demo when it ships</Link>
        </div>
        <p className={styles.heroProof}>
          In a recovery test, a host stopped during a clan donation. The client retried. The gold moved once.{' '}
          <Link to="/platform#running-demo">See what handled the retry →</Link>
        </p>
        <p className={styles.note}>In development · Tech demo in preparation</p>
      </div>
      <span className={styles.artCredit}>Ashen Paths · Cinderwood Reach</span>
    </header>
  );
}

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
          <CodeBlock language="conjure" title="UpgradePetIntent · local DSL command">{COMPANION_COMMAND}</CodeBlock>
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

function CompanionDemo(): ReactNode {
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
    <section id="companions" className={styles.companions} aria-labelledby="companion-title">
      <div className={`container ${styles.demoGrid}`}>
        <div className={styles.demoIntro}>
          <span className="cdb-kicker">Ashen Paths · Interactive illustration</span>
          <h2 id="companion-title">Two companions share the last of your ore.</h2>
          <p>Upgrade the raven or the wisp. Its level rises and the ore is spent. The other upgrade now costs more than you have left.</p>
          <h3>Why does the other button change?</h3>
          <p>The raven and the wisp read the same wallet. The studio defines when an upgrade is affordable. As the balance changes, Conjure updates the affected rows automatically. That’s incremental view maintenance (IVM).</p>
        </div>
        <div className={styles.demoPanel}>
          <Tabs className={styles.demoTabs} defaultValue="play" queryString="companions">
            <TabItem value="play" label="Try it">
              <div className={styles.roster}>
                <div className={styles.rosterHead}><strong>Companions</strong><span className={styles.wallet}>Wallet · <img src={imageBase + 'ashen-ore.webp'} width="24" height="24" alt="" /> {ore} ore</span></div>
                <div className={styles.cards}>
                  {rows.map((pet, i) => (
                    <article key={pet.name} className={styles.pet} data-state={pet.state}>
                      <div className={styles.portrait}><img src={imageBase + pet.image + '.webp'} alt="" width="410" height="410" /></div>
                      <div className={styles.petInfo}>
                        <h3>{pet.name}</h3>
                        <p>{pet.level === null ? 'Not bonded' : `Level ${pet.level} / ${pet.maxLevel}`}</p>
                        <button type="button" disabled={pet.state !== 'Ready'}
                          aria-label={pet.state === 'Ready' ? `Upgrade ${pet.name} for ${pet.cost} ore` : undefined}
                          onClick={() => setSelected(i)}>
                          {pet.state === 'Unbonded' ? 'Locked' : pet.state === 'AtCap' ? 'Max level' : <>
                            {pet.state === 'Ready' ? 'Upgrade' : 'Needs'}
                            <img src={imageBase + 'ashen-ore.webp'} width="20" height="20" alt="" />
                            {pet.cost} ore
                          </>}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                <div className={styles.result}><span aria-live="polite">{upgraded
                  ? `${upgraded.name} reached level 2. Only ${ore} ore remain.`
                  : 'Enough ore for either upgrade.'}</span>
                  <button type="button" disabled={!upgraded} onClick={() => setSelected(null)}>Reset</button>
                </div>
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

const GOLD_FLOW = [
  {
    key: 'offline',
    title: 'Earn gold offline',
    description: 'The client runs the reward rule and records the action. The player can keep playing.',
  },
  {
    key: 'sync',
    title: 'Confirm it on reconnect',
    description: 'The server runs the same rule to verify the reward. The player doesn’t get paid twice.',
  },
  {
    key: 'online',
    title: 'Donate to the clan',
    description: 'Now online, the player can transfer gold to the clan. The server coordinates both balances and recognizes a retried request.',
  },
] as const;

function StudioCase(): ReactNode {
  const outpost = useBaseUrl('/img/clan-demo-outpost.svg');
  const keep = useBaseUrl('/img/clan-demo-keep.svg');
  return (
    <section className={styles.story} id="why-conjure" aria-labelledby="why-conjure-title">
      <div className={`container ${styles.storyInner}`}>
        <header className={styles.storyIntro}>
          <div>
            <span className="cdb-kicker">Why Conjure</span>
            <h2 id="why-conjure-title">What happens when a clan donation arrives twice?</h2>
          </div>
          <p>
            A clan donation looks like a button. Behind it are two balances, a connection that can drop,
            and a request that can arrive twice. Studios keep rebuilding this machinery for features
            players expect to just work.
          </p>
        </header>
        <div className={styles.caseSpread}>
          <figure className={styles.caseArt} aria-labelledby="gold-journey">
            <div className={styles.caseViews} aria-hidden="true">
              <div><img src={outpost} alt="" width={640} height={300} /><span>Ashwood Outpost</span></div>
              <div><img src={keep} alt="" width={640} height={300} /><span>Ironwood Keep</span></div>
            </div>
            <div className={styles.caseRoute} aria-hidden="true">
              <span className={styles.routeCoin}><svg viewBox="0 0 24 24" fill="none"><path d="m12 4 6.5 8-6.5 8-6.5-8Z" stroke="currentColor"/><path d="M12 7v10" stroke="currentColor" opacity=".65"/></svg></span>
            </div>
            <figcaption className={styles.caseCaption}>
              <span>One player’s journey</span>
              <h3 id="gold-journey">From battle reward to clan treasury.</h3>
            </figcaption>
          </figure>
          <div className={styles.caseStory}>
            <ol className={styles.goldFlow} role="list">
              {GOLD_FLOW.map(stage => (
                <li key={stage.key} className={styles.goldStage} data-stage={stage.key}>
                  <span className={styles.stageDot} aria-hidden="true" />
                  <div><h4>{stage.title}</h4><p>{stage.description}</p></div>
                </li>
              ))}
            </ol>
            <Link className={styles.caseAction} to="/platform#running-demo">
              See the recovery test <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className={styles.evidence}>
          <div>
            <span className={styles.evidenceLabel}>Development demo</span>
            <p>In a recovery test, a host stopped during a donation. On retry the server returned <code>Duplicate</code> and the transfer was applied once. <Link to="/platform#running-demo">See the test setup →</Link></p>
          </div>
          <Link to="/articles/borrow-checker-game-economies">Read the engineering breakdown <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}

// Figures counted in the Ashen Paths schema on 9 December 2026; recount before changing them.
function AshenScale(): ReactNode {
  return (
    <section className="cdb-section" aria-labelledby="ashen-scale-title">
      <div className="container">
        <span className="cdb-kicker">Ashen Paths · Reference game</span>
        <h2 className="cdb-h2" id="ashen-scale-title">A whole game economy in one schema</h2>
        <p className="cdb-lead">Ashen Paths is the game we build on Conjure to find where it breaks. Purchases, rewards and upgrades are schema commands; battle simulation and UI stay in C#.</p>
        <dl className={styles.stats}>
          <div><dt>179</dt><dd>tables</dd></div>
          <div><dt>319</dt><dd>commands</dd></div>
          <div><dt>284</dt><dd>queries, 86 reactive</dd></div>
          <div><dt>28</dt><dd>schema files, about 1 MB</dd></div>
        </dl>
        <p className={styles.scaleFacts}><strong>Content:</strong> 30 heroes, 12 companions, 20 chapters with 200 stages, 80 quests, 103 shop offers, 20 events.</p>
        <p className={styles.scaleFacts}><strong>Systems:</strong> campaign, arena with ladder and defense, summoning, forge, alchemy, artifacts and runes, guild, mail, season pass and level pass, quests, shops, VIP, events.</p>
        <p className={styles.scaleNote}>Counted on 9 December 2026. Today the game runs offline on the client data layer.</p>
      </div>
    </section>
  );
}

function CommercialModel(): ReactNode {
  useBrokenLinks().collectAnchor('licensing');
  useBrokenLinks().collectAnchor('contact');
  useBrokenLinks().collectAnchor('tech-demo');
  return (
    <section className="cdb-section" id="licensing">
      <div className="container">
        <span className="cdb-kicker">Planned licensing</span>
        <h2 className="cdb-h2">How studios would pay for Conjure</h2>
        <dl className={styles.terms}>
          <div>
            <dt>One compiler license per game</dt>
            <dd>Pay from soft launch, not per concurrent player.</dd>
          </div>
          <div>
            <dt>Self-hosted by design</dt>
            <dd>Run the backend on infrastructure you choose and pay for separately. No required Conjure cloud.</dd>
          </div>
          <div>
            <dt>Source you can adapt</dt>
            <dd>While licensed, inspect and modify the runtime and server code. The compiler stays proprietary.</dd>
          </div>
        </dl>
        <div className={styles.demoSignup} id="tech-demo">
          <div>
            <span className="cdb-kicker">Tech demo</span>
            <h2>Get the tech demo when it ships</h2>
            <p>A recorded client-server tech demo is in preparation. Leave your email and you will get one message when it is out.</p>
          </div>
          <div>
            {/* Plain HTML post: Buttondown may show its own confirmation or CAPTCHA page. */}
            <form className={styles.signupForm} action="https://buttondown.com/api/emails/embed-subscribe/mstislav" method="post" target="_blank">
              <input type="hidden" name="tag" value="tech-demo" />
              <input type="email" name="email" required autoComplete="email" placeholder="you@studio.com" aria-label="Email address" />
              <button type="submit" className="button button--primary button--lg">Notify me</button>
            </form>
            <p className={styles.signupNote}><Link to="/privacy">How your email is used</Link> · <a href="https://buttondown.com/refer/mstislav" target="_blank" rel="noopener noreferrer">Powered by Buttondown</a></p>
          </div>
        </div>
        <div className={styles.founder} id="contact">
          <div>
            <span className="cdb-kicker">Founder</span>
            <h2>Talk to Mstislav Pavlov</h2>
            <p>For a studio pilot, contact Mstislav directly.</p>
          </div>
          <div className={styles.actions}>
            <a href="mailto:mstislav@conjuredb.com">mstislav@conjuredb.com</a>
            <LinkedInContact className={styles.pilotLink} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Game infrastructure for small and mid-size studios"
      description="Conjure generates a .NET client and self-hosted Orleans backend from one game model, with offline progression and shared online state.">
      <main>
        <Hero />
        <CompanionDemo />
        <AshenScale />
        <StudioCase />
        <CommercialModel />
      </main>
    </Layout>
  );
}
