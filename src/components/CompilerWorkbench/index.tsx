import {Fragment, useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {
  buy as AUCTION_BUY,
  collect as AUCTION_COLLECT,
  rejectedBuy as AUCTION_REJECTED_BUY,
  diagnostic as DP1203_DIAGNOSTIC,
  rejectedLine as AUCTION_REJECTED_LINE,
} from '@site/src/components/AuctionSafetyDemo/fixture';
import {
  PINNED_VIEW as CLAN_PINNED_VIEW,
  BATTLE_COMMAND as CLAN_BATTLE_COMMAND,
} from '@site/src/components/ClanRewardDemo/schemaExample';
import styles from './styles.module.css';

// Verbatim SchemaDSL source for BuyItem (from src/components/CodeWindow/index.tsx).
const BUY_ITEM_SCHEMA = `command BuyItem(playerId: int, itemId: int, cost: int) -> BuyItemResult {
    require @cost > 0 else InvalidCost
    update Wallet | key { PlayerId: playerId } else NoWallet | set Gold -= @cost
      | returning { gold = Gold } into wallet
    upsert Inventory | key { PlayerId = @playerId, ItemId = @itemId } | set { Amount += 1 }
    return { gold = wallet.gold }
}`;

// Verbatim generated C# executor (abridged, from src/components/CodeWindow/index.tsx BUY_TABS).
const BUY_ITEM_GENERATED_CS = `public static class BuyItemExecutor
{
    public static BuyItemOutcome ExecuteCore(
        DbContext context, BuyItemCommand command, CommandExecutionFrame frame)
    {
        if (context is null) throw new global::System.ArgumentNullException(nameof(context));
        var db = (GameDbContext)context;
        if (!(command.cost > 0))
        {
            return BuyItemOutcome.Failure(BuyItemErrorCode.InvalidCost);
        }
        var __mutation1Key = command.playerId;
        Wallet __mutation1Row;
        var __mutation1Matched = db.Wallets.TryFindById(__mutation1Key, out __mutation1Row);
        if (!__mutation1Matched)
        {
            return BuyItemOutcome.Failure(BuyItemErrorCode.NoWallet);
        }
        __mutation1Row = new Wallet
        {
            PlayerId = __mutation1Row.PlayerId,
            Gold = __mutation1Row.Gold,
        };
        __mutation1Row.Gold = __mutation1Row.Gold - command.cost;
        db.Wallets.Update(__mutation1Row);
        var wallet = new { gold = __mutation1Row.Gold };
        // … upsert Inventory: same shape — key, TryQuery on its unique index, Update or Add
        return BuyItemOutcome.Success(new BuyItemResult { gold = wallet.gold });
    }

    // + Execute(...) wrapper and error mappers
}`;

// Verbatim Ashen Paths materialized view & reactive query (from src/components/CompanionDemo/index.tsx).
const ASHEN_PET_SCHEMA = `materialized view PetBondDetail {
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
    }

reactive query WatchPetRosterCards() -> PetBondDetail[] {
    from PetBondDetail card
    | sort card.CatalogId
}`;

// Verbatim Ashen Paths Unity UI binding (from src/components/CompanionDemo/index.tsx).
const ASHEN_PET_UNITY = `bindings.BindQueryRows(
    () => _bondedOnly, _app.Store.WatchPetRosterCards, _view.Pets,
    AshenContracts.PetRosterRow.Asset(), static row => row.CatalogId,
    BindPet, OnCards);

// In the row renderer, only the action needs this flag:
view.Action.SetEnabled(row.CanBondUp);`;

const CONJURE_KW = new Set([
  'command',
  'require',
  'else',
  'update',
  'insert',
  'upsert',
  'delete',
  'from',
  'filter',
  'select',
  'derive',
  'left',
  'join',
  'sort',
  'single',
  'return',
  'returning',
  'into',
  'let',
  'if',
  'key',
  'set',
  'module',
  'materialized',
  'reactive',
  'query',
  'view',
  'table',
  'true',
  'false',
  'null',
  'int',
  'long',
  'bool',
  'string',
  'freshness',
  'pinned',
  'max_rows',
  'pin_window',
]);

const CSHARP_KW = new Set([
  'public',
  'static',
  'class',
  'if',
  'is',
  'null',
  'throw',
  'new',
  'nameof',
  'var',
  'return',
  'out',
  'int',
  'long',
  'bool',
  'string',
  'global',
]);

// Lightweight, deterministic line tokenizer aligned with Engine Blueprint palette.
function highlightLine(line: string, lang: 'conjure' | 'csharp'): ReactNode {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const kwSet = lang === 'conjure' ? CONJURE_KW : CSHARP_KW;
  const regex = /(@@[A-Za-z_]\w*|@[A-Za-z_]\w*|"(?:\\.|[^"\\])*"|\b\d+(?:min|s|ms)?\b|\b[A-Za-z_]\w*\b)/g;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<Fragment key={key++}>{codePart.slice(lastIndex, match.index)}</Fragment>);
    }
    const token = match[0];
    if (token.startsWith('@@')) {
      nodes.push(<span key={key++} className={styles.tkAttr}>{token}</span>);
    } else if (token.startsWith('@')) {
      nodes.push(<span key={key++} className={styles.tkVar}>{token}</span>);
    } else if (token.startsWith('"')) {
      nodes.push(<span key={key++} className={styles.tkStr}>{token}</span>);
    } else if (/^\d/.test(token)) {
      nodes.push(<span key={key++} className={styles.tkNum}>{token}</span>);
    } else if (kwSet.has(token)) {
      nodes.push(<span key={key++} className={styles.tkKw}>{token}</span>);
    } else if (/^[A-Z][A-Za-z0-9_]*$/.test(token)) {
      const nextChar = codePart[match.index + token.length];
      nodes.push(
        <span key={key++} className={nextChar === '(' ? styles.tkFn : styles.tkTy}>
          {token}
        </span>,
      );
    } else {
      nodes.push(<Fragment key={key++}>{token}</Fragment>);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < codePart.length) {
    nodes.push(<Fragment key={key++}>{codePart.slice(lastIndex)}</Fragment>);
  }
  if (commentPart) {
    nodes.push(<span key={key++} className={styles.tkCom}>{commentPart}</span>);
  }
  return nodes.length > 0 ? nodes : ' ';
}

function BlueprintCode({
  file,
  meta,
  code,
  lang,
  highlightLineNum,
  highlightTag,
  maxHeight,
}: {
  file: string;
  meta: string;
  code: string;
  lang: 'conjure' | 'csharp';
  highlightLineNum?: number;
  highlightTag?: string;
  maxHeight?: string;
}): ReactNode {
  const lines = code.split('\n');
  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeBar}>
        <span className={styles.codeFile}>{file}</span>
        <span className={styles.codeMeta}>{meta}</span>
      </div>
      <div className={styles.codeScroll} style={maxHeight ? {maxHeight} : undefined}>
        <pre className={styles.codePre}>
          <code>
            {lines.map((line, idx) => {
              const num = idx + 1;
              const isErr = highlightLineNum === num;
              return (
                <div
                  key={num}
                  className={isErr ? `${styles.codeLine} ${styles.codeLineErr}` : styles.codeLine}>
                  <span className={styles.lineNum} aria-hidden="true">
                    {String(num).padStart(2, '0')}
                  </span>
                  <span className={styles.lineText}>
                    {highlightLine(line, lang)}
                    {isErr && highlightTag ? (
                      <span className={styles.errTag}>← {highlightTag}</span>
                    ) : null}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}

type TabId = 'borrow' | 'codegen' | 'ivm' | 'replay';

const TABS: {id: TabId; num: string; label: string; sub: string}[] = [
  {id: 'borrow', num: '01', label: 'BORROW CHECKER', sub: 'DP1203 · ESCROW'},
  {id: 'codegen', num: '02', label: 'GENERATED C#', sub: 'PLAIN AOT SOURCE'},
  {id: 'ivm', num: '03', label: 'UNITY + IVM', sub: 'REACTIVE VIEWS'},
  {id: 'replay', num: '04', label: 'OFFLINE REPLAY', sub: 'PINNED + VERIFIED'},
];

export default function CompilerWorkbench(): ReactNode {
  const [active, setActive] = useState<TabId>('borrow');
  const [auctionMode, setAuctionMode] = useState<'rejected' | 'safe'>('rejected');

  return (
    <div className={styles.workbench}>
      {/* Top 4-tab selector rail */}
      <div className={styles.tabRail} role="tablist" aria-label="Conjure compiler workbench">
        {TABS.map(tab => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`wb-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`wb-panel-${tab.id}`}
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

      {/* Active tabpanel */}
      {active === 'borrow' && (
        <div
          className={styles.stageGrid}
          role="tabpanel"
          id="wb-panel-borrow"
          aria-labelledby="wb-tab-borrow">
          <div className={styles.stageLeft}>
            <div className={styles.modeBar}>
              <span className={styles.modeLabel}>AUCTION.BUY // COMPILER SAFETY CHECK</span>
              <div className={styles.modeSwitch} role="group" aria-label="Auction rule variant">
                <button
                  type="button"
                  aria-pressed={auctionMode === 'rejected'}
                  className={
                    auctionMode === 'rejected'
                      ? `${styles.modeBtn} ${styles.modeBtnErr}`
                      : styles.modeBtn
                  }
                  onClick={() => setAuctionMode('rejected')}>
                  [!] Rejected: direct seller credit
                </button>
                <button
                  type="button"
                  aria-pressed={auctionMode === 'safe'}
                  className={
                    auctionMode === 'safe'
                      ? `${styles.modeBtn} ${styles.modeBtnOk}`
                      : styles.modeBtn
                  }
                  onClick={() => setAuctionMode('safe')}>
                  [✓] Safe: Hold → Collect
                </button>
              </div>
            </div>

            {auctionMode === 'rejected' ? (
              <>
                <BlueprintCode
                  file="auction.conjure"
                  meta="SCHEMADSL · DIRECT SELLER CREDIT"
                  code={AUCTION_REJECTED_BUY}
                  lang="conjure"
                  highlightLineNum={AUCTION_REJECTED_LINE}
                  highlightTag="DP1203"
                />
                <div className={styles.diagBox} role="region" aria-label="Compiler diagnostic DP1203">
                  <div className={styles.diagHead}>
                    <span className={styles.diagBadge}>BUILD FAILED · 1 ERROR</span>
                    <span>DISTRIBUTED PLANNER DIAGNOSTIC</span>
                  </div>
                  <p className={styles.diagBody}>
                    <strong>DP1203</strong>
                    {DP1203_DIAGNOSTIC.slice('DP1203'.length)}
                  </p>
                </div>
              </>
            ) : (
              <>
                <BlueprintCode
                  file="auction.conjure · Buy"
                  meta="SCHEMADSL · RECORD THE SALE"
                  code={AUCTION_BUY}
                  lang="conjure"
                />
                <div className={styles.splitDivider}>
                  <span>SEPARATE SELLER CLAIM // UNCAPPED PROCEEDS</span>
                </div>
                <BlueprintCode
                  file="auction.conjure · CollectProceeds"
                  meta="SCHEMADSL · CLAIM PROCEEDS"
                  code={AUCTION_COLLECT}
                  lang="conjure"
                />
                <div className={styles.okBox}>
                  <span className={styles.okBadge}>BUILD ACCEPTED</span>
                  <span>ESCROW GENERATED · HOLD → DECIDE → OBLIGATE</span>
                </div>
              </>
            )}
          </div>

          <aside className={styles.stageRight}>
            <span className={styles.railKicker}>COMPILE-TIME ECONOMY SAFETY</span>
            <h3>Catch dupe &amp; stranded-payout bugs before runtime</h3>
            <p>
              Three owners touch an auction sale: buyer, lot, and seller. If a direct credit to the
              seller can overflow their cap after the lot commits, hand-written backends either lose
              gold or need fragile compensating refunds. Conjure refuses to compile the unsafe rule.
            </p>
            <dl className={styles.factList}>
              <div>
                <dt>CRASH GAP</dt>
                <dd>Host stops mid-transfer? Hold reserves funds before the decision step commits.</dd>
              </div>
              <div>
                <dt>DOUBLE-SPEND WINDOW</dt>
                <dd>Concurrent spends cannot read reserved funds; retries reuse operation identity.</dd>
              </div>
              <div>
                <dt>UNPAYABLE POST-DECISION PAYOUT</dt>
                <dd>Rejected at build time with <code>DP1203</code> before a single player hits production.</dd>
              </div>
            </dl>
            <div className={styles.railLinks}>
              <Link to="/articles/borrow-checker-game-economies">Read the borrow-checker breakdown →</Link>
              <Link to="/demos#auction-safety">Try the interactive auction demo →</Link>
            </div>
          </aside>
        </div>
      )}

      {active === 'codegen' && (
        <div
          className={styles.stageGrid}
          role="tabpanel"
          id="wb-panel-codegen"
          aria-labelledby="wb-tab-codegen">
          <div className={styles.stageLeft}>
            <BlueprintCode
              file="shop.conjure"
              meta="INPUT SCHEMADSL · 1 COMMAND"
              code={BUY_ITEM_SCHEMA}
              lang="conjure"
            />
            <div className={styles.splitDivider}>
              <span>CONJURE COMPILER → PLAIN AOT C# · ZERO REFLECTION</span>
            </div>
            <BlueprintCode
              file="BuyItemExecutor.g.cs"
              meta="GENERATED C# (ABRIDGED)"
              code={BUY_ITEM_GENERATED_CS}
              lang="csharp"
              maxHeight="22rem"
            />
          </div>

          <aside className={styles.stageRight}>
            <span className={styles.railKicker}>INSPECTABLE AOT OUTPUT</span>
            <h3>Plain C# you can open and debug</h3>
            <p>
              There is no runtime interpreter on the hot path, no dynamic proxies, and no hidden
              reflection. Open the generated <code>.g.cs</code> file in your IDE, set a breakpoint,
              and step straight through every guard and table update.
            </p>
            <dl className={styles.factList}>
              <div>
                <dt>IL2CPP &amp; MOBILE READY</dt>
                <dd>Static typed executors with dense-ID index lookups and explicit error codes.</dd>
              </div>
              <div>
                <dt>ONE EXECUTOR, TWO RUNTIMES</dt>
                <dd>The exact same compiled C# runs on the Unity client and the .NET 8 Orleans backend.</dd>
              </div>
              <div>
                <dt>DETERMINISTIC BY CONSTRUCTION</dt>
                <dd>Matching starting state and inputs yield identical outcomes on replay.</dd>
              </div>
            </dl>
            <div className={styles.railLinks}>
              <Link to="/how-it-works">Inside the 5-stage compiler →</Link>
              <Link to="/data-layer">Inspect ConjureDB benchmarks →</Link>
            </div>
          </aside>
        </div>
      )}

      {active === 'ivm' && (
        <div
          className={styles.stageGrid}
          role="tabpanel"
          id="wb-panel-ivm"
          aria-labelledby="wb-tab-ivm">
          <div className={styles.stageLeft}>
            <BlueprintCode
              file="pet-bond.conjure"
              meta="ASHEN PATHS · MATERIALIZED VIEW + REACTIVE QUERY"
              code={ASHEN_PET_SCHEMA}
              lang="conjure"
              maxHeight="21rem"
            />
            <div className={styles.splitDivider}>
              <span>Z-SET INCREMENTAL VIEW MAINTENANCE → UNITY UI BINDING</span>
            </div>
            <BlueprintCode
              file="PetScreen.cs"
              meta="UNITY CLIENT · UIKIT BINDING"
              code={ASHEN_PET_UNITY}
              lang="csharp"
            />
          </div>

          <aside className={styles.stageRight}>
            <span className={styles.railKicker}>ASHEN PATHS PRODUCTION PATTERN</span>
            <h3>Spend ore once. Every dependent button updates.</h3>
            <p>
              In <em>Ashen Paths</em>, companion cards join against the player&apos;s wallet.
              Upgrading Dusk Raven spends ore and automatically flips Astral Wisp&apos;s{' '}
              <code>CanBondUp</code> flag — with zero hand-wired event buses or presenter refresh
              boilerplate.
            </p>
            <dl className={styles.factList}>
              <div>
                <dt>O(CHANGES) MAINTENANCE</dt>
                <dd>Commits push only row deltas through compiled join, filter, and Top-K maintainers.</dd>
              </div>
              <div>
                <dt>NO SILENT FULL RESCANS</dt>
                <dd>Query shapes that cannot be maintained incrementally are rejected at compile time.</dd>
              </div>
              <div>
                <dt>THIN UNITY PRESENTERS</dt>
                <dd>Screens subscribe to typed view rows instead of cross-feature manager singletons.</dd>
              </div>
            </dl>
            <div className={styles.railLinks}>
              <Link to="/demos#companions">Try the companion upgrade demo →</Link>
              <Link to="/how-it-works#ivm">How incremental view maintenance works →</Link>
            </div>
          </aside>
        </div>
      )}

      {active === 'replay' && (
        <div
          className={styles.stageGrid}
          role="tabpanel"
          id="wb-panel-replay"
          aria-labelledby="wb-tab-replay">
          <div className={styles.stageLeft}>
            <BlueprintCode
              file="clan-bonus.conjure"
              meta="SCHEMADSL · PINNED SHARED VIEW + OFFLINE COMMAND"
              code={`${CLAN_PINNED_VIEW}\n\n${CLAN_BATTLE_COMMAND}`}
              lang="conjure"
            />
            <div className={styles.traceWrap}>
              <div className={styles.traceHead}>
                <span>EXECUTION TRACE // OFFLINE ACTION → SERVER VERDICT</span>
                <span>PIN_WINDOW: 2MIN</span>
              </div>
              <ol className={styles.traceList}>
                <li className={styles.traceOffline}>
                  <span className={styles.traceStep}>01 // OFFLINE</span>
                  <p>
                    Client runs <code>WinBattle()</code> locally using saved clan bonus pin{' '}
                    <code>v7</code> and appends the action to its local WAL journal.
                  </p>
                </li>
                <li className={styles.traceSync}>
                  <span className={styles.traceStep}>02 // RECONNECT</span>
                  <p>
                    Orleans validates pin <code>v7</code> against the 2-minute window and replays{' '}
                    <code>WinBattle()</code> with the same compiled C# — confirming once without
                    double payout.
                  </p>
                </li>
                <li className={styles.traceReject}>
                  <span className={styles.traceStep}>03 // TAMPERED</span>
                  <p>
                    If a modified client submits an invalid journal or forged bonus, server replay
                    rejects it and reconciles the device back to authoritative state.
                  </p>
                </li>
              </ol>
            </div>
          </div>

          <aside className={styles.stageRight}>
            <span className={styles.railKicker}>OFFLINE-FIRST · ZERO-TRUST SERVER</span>
            <h3>Play offline. Server never trusts the balance.</h3>
            <p>
              Player-owned commands run directly on the device for instant feel. Shared data like a
              clan&apos;s +20% battle bonus can be published as a bounded pinned view so offline
              sessions still work without writing directly to the clan partition.
            </p>
            <dl className={styles.factList}>
              <div>
                <dt>ACTIONS IN, NOT BALANCES</dt>
                <dd>The client sends its action journal and pin version — never an overwritable gold total.</dd>
              </div>
              <div>
                <dt>BOUNDED FRESHNESS</dt>
                <dd><code>pin_window</code> caps how long a saved shared value stays valid offline.</dd>
              </div>
              <div>
                <dt>AUTOMATIC RECONCILIATION</dt>
                <dd>Invalid journals are refused before any downstream queued shared action runs.</dd>
              </div>
            </dl>
            <div className={styles.railLinks}>
              <Link to="/demos#gameplay-example">Try the offline clan bonus demo →</Link>
              <Link to="/demos#replay">See a tampered journal rejected →</Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
