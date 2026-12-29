export type TourFeatureTag = 'FEATURE 01 · ECONOMY & CLOCK' | 'FEATURE 02 · GEAR & UI' | 'FEATURE 03 · CLAN & SHOP' | 'LIVEOPS & BUDGETS';

export type TourStep = {
  id: string;
  num: string;
  shortTitle: string;
  feature: TourFeatureTag;
  title: string;
  summary: string;
  filename: string;
  code: string;
  highlightLines?: string;
  why: string;
  proves: {
    tag: string;
    tone: 'gold' | 'server' | 'wire';
    title: string;
    detail: string;
  }[];
  takeaway: string;
  interactive?: 'chest-bug' | 'gear-preview' | 'patch-diff';
};

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'currencies',
    num: '01',
    shortTitle: 'LiveOps currencies',
    feature: 'FEATURE 01 · ECONOMY & CLOCK',
    title: 'Define currencies once — add event tokens in config forever',
    summary:
      'Real live-service games don’t add a new database column every time LiveOps launches a weekend event. One config table defines every currency and its cap; one player table stores balances.',
    filename: '01-economy.conjure',
    code: `table CurrencyConfig(partition: content) {
    Id: int @id
    Group: CurrencyGroup            // Soft | Hard | Ticket | Event
    MaxCap: long @range(1..)        // Energy: 120, Tickets: 99, Gold: 10^12
    @@dense(fields: [Id])           // Verified at load -> O(1) array lookup
}

table CurrencyRow(partition: player, max_per_key: 64) {
    Owner: long
    CurrencyId: int @relation(CurrencyConfig.Id)
    Balance: long @currency(key: CurrencyId) @range(0..CurrencyConfig(CurrencyId).MaxCap)
    @@unique(fields: [Owner, CurrencyId])
}`,
    highlightLines: '4,5,11',
    why: 'Each currency has its own cap inside CurrencyConfig. Binding @range(0..CurrencyConfig(CurrencyId).MaxCap) directly to the config row means commands never duplicate cap checks, and LiveOps can ship new event currencies in JSON without touching the schema.',
    proves: [
      {
        tag: 'CODEGEN · @@dense',
        tone: 'gold',
        title: 'Verified dense array lookup',
        detail:
          'When content loads, Conjure checks that CurrencyConfig.Id is dense and emits an O(1) flat array lookup instead of a hash probe.',
      },
      {
        tag: 'ECONOMY & REFUNDS · @currency',
        tone: 'server',
        title: 'LiveOps-aware economy & refund accounting',
        detail:
          'Every currency present in CurrencyConfig (including newly added event tokens) is automatically tracked by the pre-ship economy verifier and paid/free/overflow accounting.',
      },
      {
        tag: 'BOUNDS · CONFIG RANGE',
        tone: 'gold',
        title: 'Real per-currency upper bounds',
        detail:
          'Formula checks read actual MaxCap values from config (e.g. Energy <= 120) so arithmetic proofs stay tight without false warnings.',
      },
    ],
    takeaway: '12 lines replace hardcoded Gold/Gems/Energy columns and manual per-currency cap checks.',
  },
  {
    id: 'aliases',
    num: '02',
    shortTitle: 'Named aliases',
    feature: 'FEATURE 01 · ECONOMY & CLOCK',
    title: 'Name stable entities once — kill magic IDs everywhere',
    summary:
      'Currencies, starter items, tickets, and progress counters often have stable IDs that never change. Universal typed aliases give them clean names across commands, UI views, and invariants.',
    filename: '01-economy.conjure',
    code: `// Works for any table: currencies, items, counters, or fixed configs
alias Gold        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gold)
alias Gems        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gems)
alias ChestTicket = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.IdleChestTicket)
alias DailyChests = CounterRow(Owner == me.Id && Key == CounterKey.DailyIdleChests)`,
    highlightLines: '2-5',
    why: 'Aliases are a general language feature, not a currency-only special case. Whether you touch Gold, a ReviveTicket item, or a TutorialDone counter, you write readable domain code instead of scattering raw integers (1, 1001) across dozens of files.',
    proves: [
      {
        tag: 'LOAD FACT',
        tone: 'gold',
        title: 'Config key existence verified at load',
        detail:
          'If someone accidentally deletes or renames CurrencyId.IdleChestTicket in content config, the pack fails closed at load time instead of crashing mid-session.',
      },
      {
        tag: 'ZERO RUNTIME COST',
        tone: 'server',
        title: 'Compiled straight to keyed lookups',
        detail:
          'Aliases desugar at compile time into the exact same typed key lookups and updates — zero wrapper objects, zero reflection.',
      },
    ],
    takeaway: 'One uniform alias mechanism covers currencies, items, counters, and fixed catalog rows.',
  },
  {
    id: 'idle-chest',
    num: '03',
    shortTitle: 'Command + exploit check',
    feature: 'FEATURE 01 · ECONOMY & CLOCK',
    title: 'Write one command — catch an infinite-gold loop before launch',
    summary:
      'Now write the player’s Idle Chest command. Notice how clean it stays: no manual Gold cap lookup, no networking glue, and one forgotten line is caught automatically in seconds.',
    filename: '01-economy.conjure',
    code: `command OpenIdleChest(hours: int, clock: monotonic_hwm) -> long {
    require @hours >= 1 && @hours <= 24 else InvalidHours
    require ChestTicket.Balance >= 1L else NoTicket
    update ChestTicket { Balance -= 1L }            // Try toggling this line below ->
    let reward = (@hours as long) * 600L
    update Gold { Balance += reward }               // MaxCap enforced by @range on Balance
    update DailyChests { Value += 1 }
    return reward
}`,
    highlightLines: '1,4,6',
    why: 'The command touches only the player’s own partition and is deterministic, so Conjure compiles it for both offline-first Unity execution and authoritative server replay. Toggle the ticket debit below to see what the pre-ship verifier catches.',
    proves: [
      {
        tag: 'VERIFY-ECONOMY',
        tone: 'wire',
        title: 'Finds multi-step exploits automatically',
        detail:
          'Extracts resource transitions from compiled commands, searches for positive-gain cycles, and replays the exact attack sequence on the real command runtime.',
      },
      {
        tag: 'INFER-BOUNDS',
        tone: 'gold',
        title: 'Proves reward math overflow-free',
        detail:
          'Propagates 1 <= hours <= 24 through (@hours as long) * 600L and confirms zero integer overflow or divide-by-zero.',
      },
      {
        tag: 'CLOCK CONTRACT',
        tone: 'server',
        title: 'clock: monotonic_hwm verified at build',
        detail:
          'Header option guarantees time-dependent rules cannot silently regress if device clocks move backward.',
      },
    ],
    takeaway: 'No separate faucet/sink list to maintain — the verifier infers every writer directly from the command body.',
    interactive: 'chest-bug',
  },
  {
    id: 'gear-upgrade',
    num: '04',
    shortTitle: 'Gear & conservation law',
    feature: 'FEATURE 02 · GEAR & UI',
    title: 'Upgrade & reset gear — prove resets can never mint gold',
    summary:
      'Add a second meta-feature: upgrading gear from a config curve, resetting it for a 95% refund, and declaring one cross-table conservation invariant.',
    filename: '02-gear-upgrade.conjure',
    code: `table GearUpgradeConfig(partition: content) {
    Rarity: int
    Level: int
    GoldCost: long @range(1..10000000L)
    @@unique(fields: [Rarity, Level])
    @@dense(fields: [Rarity, Level])
}

table PlayerGear(partition: player, origin: tracked, max_per_key: 100) {
    Id: long @id
    Owner: long
    Rarity: int
    Level: int @range(1..GearConfig(Rarity).MaxLevel)
    InvestedGold: long @range(0..)
}

command UpgradeGear(gearId: long) -> int {
    require PlayerGear gear (gear.Id == @gearId && gear.Owner == me.Id) else GearNotFound
    let next = gear.Level + 1
    require GearUpgradeConfig cfg (cfg.Rarity == gear.Rarity && cfg.Level == next) else MaxLevel
    require Gold.Balance >= cfg.GoldCost else InsufficientGold
    update Gold { Balance -= cfg.GoldCost }
    update gear { Level = next, InvestedGold += cfg.GoldCost }
    return next
}

command ResetGear(gearId: long) -> long {
    require PlayerGear gear (gear.Id == @gearId && gear.Owner == me.Id) else GearNotFound
    require gear.Level > 1 else AlreadyBaseLevel
    let refund = (gear.InvestedGold * 95L) / 100L
    update gear { Level = 1, InvestedGold = 0L }
    update Gold { Balance += refund }
    return refund
}

invariant GearResetConservation {
    delta(Gold.Balance) + delta(PlayerGear.InvestedGold) <= 0L
}`,
    highlightLines: '5,6,9,13,36-38',
    why: 'Cross-table laws don’t belong inside one table or one command — so invariant stays a clean 3-line top-level rule. Meanwhile origin: tracked automatically records purchase lineage for store refunds.',
    proves: [
      {
        tag: 'CODEGEN · @@unique + @@dense',
        tone: 'gold',
        title: 'Deletes redundant indexes automatically',
        detail:
          'On Ashen, adding @@unique(fields: [CatalogId, Level]) eliminated a hash index (13 -> 0 occurrences) and turned a scan loop into one O(1) TryQuery.',
      },
      {
        tag: 'CONSERVATION INVARIANT',
        tone: 'server',
        title: 'Checked across every command sequence',
        detail:
          'If someone changes ResetGear’s formula to refund 105% or forgets to zero InvestedGold, verify-economy emits the exact 2-step Upgrade -> Reset exploit trace.',
      },
      {
        tag: 'REFUND LINEAGE · origin: tracked',
        tone: 'gold',
        title: 'Ready for store refund clawbacks',
        detail:
          'Tracked items automatically carry purchase origin through upgrades and crafting so refunds never double-charge or lose lineage.',
      },
    ],
    takeaway: '38 lines implement upgrades, resets, O(1) config lookups, refund lineage, and a conservation proof.',
  },
  {
    id: 'ui-preview',
    num: '05',
    shortTitle: 'UI availability & Preview',
    feature: 'FEATURE 02 · GEAR & UI',
    title: 'Never duplicate cost checks in UI — plus free Preview',
    summary:
      'In Ashen, 1 in 6 UI views duplicated command affordability guards by hand. Here, the view asks the compiled UpgradeGear command directly — and Preview computes the exact before/after diff with zero live writes.',
    filename: '02-gear-upgrade.conjure',
    code: `view GearUpgradeCard(gearId: long) {
    from PlayerGear gear
    | filter gear.Id == @gearId && gear.Owner == me.Id
    | left join GearUpgradeConfig next (
        next.Rarity == gear.Rarity && next.Level == gear.Level + 1
      )
    | select {
        GearId     = gear.Id,
        Level      = gear.Level,
        NextCost   = next.GoldCost,
        CanUpgrade = availability UpgradeGear(gear.Id)
      }
}`,
    highlightLines: '11',
    why: 'The compiler slices every read-only require before the first write in UpgradeGear and compiles it into a 4-state availability check. When the player hovers or opens the modal, store.Operations.Preview(new UpgradeGearCommand(gearId)) runs the real command in a rollback scope.',
    proves: [
      {
        tag: 'SINGLE SOURCE OF TRUTH',
        tone: 'gold',
        title: 'UI buttons cannot drift from server rules',
        detail:
          'Change a requirement in UpgradeGear (level cap, gold cost, new prerequisite) and GearUpgradeCard updates automatically on rebuild.',
      },
      {
        tag: 'SPECULATIVE PREVIEW',
        tone: 'server',
        title: 'Exact row diff, 0 live DB mutation',
        detail:
          'Executes the real compiled command inside an isolated scope, returns the exact Pet/Gear + Wallet diff (or typed refusal like InsufficientGold), and always rolls back.',
      },
    ],
    takeaway: 'Eliminates a whole class of "green button fails on tap" bugs and removes hand-written preview calculators.',
    interactive: 'gear-preview',
  },
  {
    id: 'clan-escrow',
    num: '06',
    shortTitle: 'Clan escrow safety',
    feature: 'FEATURE 03 · CLAN & SHOP',
    title: 'Cross-owner transfers without crash gaps or double-spends',
    summary:
      'Now add a Clan on its own server partition. DonateToClan touches two independent owners — the player and the clan — in 8 lines of game logic.',
    filename: '03-clan-and-shop.conjure',
    code: `table Clan(partition: clan) {
    Id: long @id
    Treasury: long @currency @range(0..)
}

command DonateToClan(clanId: long, amount: long) -> long {
    require @amount > 0L else InvalidAmount
    require Gold.Balance >= @amount else InsufficientGold
    require Clan clan (clan.Id == @clanId) else ClanNotFound
    update Gold { Balance -= @amount }
    update clan { Treasury += @amount }
    return Gold.Balance
}`,
    highlightLines: '1,10,11',
    why: 'Because the compiler sees partition: player and partition: clan in the same schema, it classifies DonateToClan as an online cross-partition command automatically — zero hand-written locks, retry queues, or compensating refunds.',
    proves: [
      {
        tag: 'GENERATED ESCROW',
        tone: 'server',
        title: 'Hold -> Decide -> Obligate automatically',
        detail:
          'Places a hold on the player’s Gold, commits the single yes/no decision on the Clan grain, then settles the deduction idempotently across crashes and retries.',
      },
      {
        tag: 'COMPILE-TIME BORROW CHECK',
        tone: 'gold',
        title: 'Catches unpayable post-decision writes',
        detail:
          'If a post-decision credit could overflow a recipient’s cap (like a full auction purse), compilation refuses the schema before runtime.',
      },
    ],
    takeaway: '13 lines of declarative rules replace months of hand-rolled distributed transfer plumbing.',
  },
  {
    id: 'timed-shop',
    num: '07',
    shortTitle: 'Event shop & deadlines',
    feature: 'FEATURE 03 · CLAN & SHOP',
    title: 'Time-limited offers for any LiveOps currency — zero polling',
    summary:
      'One shop handles Gold, Gems, and any weekend event currency LiveOps invents later — and updates the UI at the exact second an offer opens or expires.',
    filename: '03-clan-and-shop.conjure',
    code: `table ShopOfferConfig(partition: content) {
    Id: int @id
    CurrencyId: int @relation(CurrencyConfig.Id)    // Works with any LiveOps event currency
    Price: long @range(1..)
    StartAt: long
    EndAt: long
    @@dense(fields: [Id])
}

command BuyShopOffer(offerId: int, clock: monotonic_hwm) {
    require ShopOfferConfig offer (offer.Id == @offerId) else OfferNotFound
    require ctx.now >= offer.StartAt && ctx.now < offer.EndAt else OfferClosed
    require CurrencyRow wallet (wallet.Owner == me.Id && wallet.CurrencyId == offer.CurrencyId) else NoWallet
    require wallet.Balance >= offer.Price else InsufficientCurrency
    update wallet { Balance -= offer.Price }
}

view ActiveShopCard(clock: bounded) {
    from ShopOfferConfig offer
    | filter ctx.now >= offer.StartAt && ctx.now < offer.EndAt
    | select { OfferId = offer.Id, Price = offer.Price, CanBuy = availability BuyShopOffer(offer.Id) }
}`,
    highlightLines: '3,12,18',
    why: 'Instead of polling every frame to check whether a flash sale expired, clock: bounded tells the compiler to analyze the ctx.now comparisons and compute the exact next transition timestamp.',
    proves: [
      {
        tag: 'EVENT-DRIVEN TIME',
        tone: 'gold',
        title: 'Exact NextChangeAt deadline queue',
        detail:
          'The reactive view sleeps until the earliest StartAt or EndAt deadline and wakes once — zero per-frame polling loops.',
      },
      {
        tag: 'LIVEOPS CURRENCIES',
        tone: 'server',
        title: 'Zero schema changes for new events',
        detail:
          'Add WinterTokens to CurrencyConfig and a row to ShopOfferConfig — BuyShopOffer, ActiveShopCard, and verify-economy all pick it up immediately.',
      },
    ],
    takeaway: 'One 22-line shop serves every currency and auto-expires offers on exact server timestamps.',
  },
  {
    id: 'liveops-budgets',
    num: '08',
    shortTitle: 'Patch diff, facts & trace',
    feature: 'LIVEOPS & BUDGETS',
    title: 'Ship balance patches safely — and trace incidents with 0 prod logs',
    summary:
      'Our entire 3-feature RPG is ~115 lines of schema. Now see what happens on a Friday LiveOps balance patch — and how verified facts stay strictly separated from stale-prone hints.',
    filename: 'LiveOps CLI & CI gate',
    code: `# 1. Check a +25% GoldCost patch before publishing
conjure-tools content-diff --baseline v1.bin --candidate v2.bin

# 2. Check static server work, allocations, and view cascade fan-out
conjure-compiler verify Game.Server.csproj --resource-budget-mode advisory

# 3. Investigate a support ticket offline (0 logging on live servers)
conjure-tools explain-provenance --sidecar Game.provenance.bin --command UpgradeGear`,
    why: 'Verified facts (@@unique, @@dense, @range, clock:, invariant, strict build assertions) fail closed with a concrete proof when violated. Optimization hints (PGO weights, write-amp targets) live in CI/PGO reports and never override compiler truth.',
    proves: [
      {
        tag: 'CONTENT-DIFF',
        tone: 'gold',
        title: 'HotReloadSafe + exact blast radius',
        detail:
          'Zero-copy diff on binary content blobs catches breaking cap tightenings and lists every affected command and view before publish.',
      },
      {
        tag: 'FACT VS HINT',
        tone: 'server',
        title: 'Static server cost & cascade visibility',
        detail:
          'Reports exact row touches, index probes, heap allocations (0 allocs proved on hot commands), and how many downstream views a command triggers.',
      },
      {
        tag: 'OFFLINE PROVENANCE',
        tone: 'gold',
        title: '0 ns hot-path logging overhead',
        detail:
          'Production C# emits zero trace logs. Support replays a single disputed command offline against the build-time sidecar map down to the exact .conjure line.',
      },
    ],
    takeaway: 'One ~115-line schema compiles the Unity client, self-hosted server, and the entire pre-ship verification suite.',
    interactive: 'patch-diff',
  },
];

export const CUMULATIVE_SCHEMA_LINES = TOUR_STEPS.slice(0, 7)
  .map(s => `// === ${s.num} · ${s.shortTitle} (${s.filename}) ===\n${s.code}`)
  .join('\n\n');
