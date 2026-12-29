export type TourStep = {
  id: string;
  num: string;
  shortTitle: string;
  title: string;
  filename: string;
  code: string;
  highlightLines?: string;
  lead: string;
  points: {label: string; text: string; tone?: 'gold' | 'server' | 'wire'}[];
  interactive?: 'chest-bug' | 'gear-preview' | 'patch-diff';
};

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'currencies',
    num: '01',
    shortTitle: 'Currencies',
    title: 'Define currencies once. Add event tokens in config.',
    filename: '01-economy.conjure',
    code: `table CurrencyConfig(partition: content) {
    Id: int @id
    Group: CurrencyGroup            // Soft | Hard | Ticket | Event
    MaxCap: long @range(1..)        // Energy: 120, Tickets: 99, Gold: 10^12
    @@dense(fields: [Id])
}

table CurrencyRow(partition: player, max_per_key: 64) {
    Owner: long
    CurrencyId: int @relation(CurrencyConfig.Id)
    Balance: long @currency(key: CurrencyId) @range(0..CurrencyConfig(CurrencyId).MaxCap)
    @@unique(fields: [Owner, CurrencyId])
}`,
    highlightLines: '5,11',
    lead: 'LiveOps adds new currencies in JSON config — never by adding new database columns.',
    points: [
      {label: '@@dense', text: 'Verified at load → O(1) flat array lookup instead of a hash probe.', tone: 'gold'},
      {label: '@range(...MaxCap)', text: 'Per-currency cap enforced automatically — no manual cap checks in commands.', tone: 'server'},
      {label: '@currency', text: 'Every config currency (including new event tokens) is tracked by the verifier and refund ledger.', tone: 'gold'},
    ],
  },
  {
    id: 'aliases',
    num: '02',
    shortTitle: 'Aliases',
    title: 'Name stable entities once. No magic IDs.',
    filename: '01-economy.conjure',
    code: `// Works for any table: currencies, items, counters, or configs
alias Gold        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gold)
alias Gems        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gems)
alias ChestTicket = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.IdleChestTicket)
alias DailyChests = CounterRow(Owner == me.Id && Key == CounterKey.DailyIdleChests)`,
    highlightLines: '2-5',
    lead: 'Stable IDs get typed names usable across commands, UI views, and invariants.',
    points: [
      {label: 'General', text: 'Works identically for currencies, starter items, tickets, and counters.', tone: 'gold'},
      {label: 'Safe at load', text: 'Deleting a referenced ID in config fails the load cleanly instead of crashing mid-game.', tone: 'server'},
      {label: 'Zero overhead', text: 'Compiles directly to keyed lookups — no wrapper objects.', tone: 'gold'},
    ],
  },
  {
    id: 'idle-chest',
    num: '03',
    shortTitle: 'Exploit check',
    title: 'One forgotten line. Caught before launch.',
    filename: '01-economy.conjure',
    code: `command OpenIdleChest(hours: int, clock: monotonic_hwm) -> long {
    require @hours >= 1 && @hours <= 24 else InvalidHours
    require ChestTicket.Balance >= 1L else NoTicket
    update ChestTicket { Balance -= 1L }
    let reward = (@hours as long) * 600L
    update Gold { Balance += reward }
    return reward
}`,
    highlightLines: '4',
    lead: 'Runs offline on Unity and replays on the server. Before shipping, Conjure scans for reward loops and formula crashes.',
    points: [
      {label: 'No faucet list', text: 'The verifier infers every writer of Gold directly from the command body.', tone: 'gold'},
      {label: 'Formula bounds', text: 'Proves (@hours as long) * 600L cannot overflow for 1..24.', tone: 'server'},
    ],
    interactive: 'chest-bug',
  },
  {
    id: 'gear-upgrade',
    num: '04',
    shortTitle: 'Upgrades & invariant',
    title: 'Upgrade, reset, and prove resets never print gold.',
    filename: '02-gear.conjure',
    code: `table GearUpgradeConfig(partition: content) {
    Rarity: int
    Level: int
    GoldCost: long @range(1..)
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

invariant GearResetConservation {
    delta(Gold.Balance) + delta(PlayerGear.InvestedGold) <= 0L
}`,
    highlightLines: '5,6,9,17-19',
    lead: 'One schema expresses O(1) config lookups, refund item lineage, and a cross-table conservation law.',
    points: [
      {label: '@@unique + @@dense', text: 'Deletes redundant secondary indexes and emits a single O(1) lookup.', tone: 'gold'},
      {label: 'invariant', text: 'Catches any ResetGear bug that refunds >100% or forgets to clear InvestedGold.', tone: 'wire'},
      {label: 'origin: tracked', text: 'Propagates purchase lineage through upgrades for store refunds.', tone: 'server'},
    ],
  },
  {
    id: 'ui-preview',
    num: '05',
    shortTitle: 'UI & Preview',
    title: 'UI buttons read the command. Zero duplicated checks.',
    filename: '02-gear.conjure',
    code: `view GearUpgradeCard(gearId: long) {
    from PlayerGear gear
    | filter gear.Id == @gearId && gear.Owner == me.Id
    | left join GearUpgradeConfig next (
        next.Rarity == gear.Rarity && next.Level == gear.Level + 1
      )
    | select {
        Level      = gear.Level,
        NextCost   = next.GoldCost,
        CanUpgrade = availability UpgradeGear(gear.Id)
      }
}`,
    highlightLines: '10',
    lead: 'The compiler turns UpgradeGear’s guards into a live UI availability check — and runs the real command in a rollback scope for Preview.',
    points: [
      {label: 'Zero drift', text: 'Change cost or cap in UpgradeGear → UI button updates automatically.', tone: 'gold'},
    ],
    interactive: 'gear-preview',
  },
  {
    id: 'clan-escrow',
    num: '06',
    shortTitle: 'Clan transfer',
    title: 'Two owners. Zero manual retry or rollback code.',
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
    lead: 'Touching player + clan partitions automatically generates a crash-safe 3-stage escrow.',
    points: [
      {label: 'Hold → Decide → Obligate', text: 'Reserves Gold first, commits once on the Clan grain, then settles idempotently across crashes.', tone: 'server'},
      {label: 'Borrow check', text: 'Refuses schemas where a post-decision credit could overflow a recipient’s cap.', tone: 'gold'},
    ],
  },
  {
    id: 'timed-shop',
    num: '07',
    shortTitle: 'Timed shop',
    title: 'Event-currency offers that expire with zero polling.',
    filename: '03-clan-and-shop.conjure',
    code: `table ShopOfferConfig(partition: content) {
    Id: int @id
    CurrencyId: int @relation(CurrencyConfig.Id)   // Any LiveOps currency
    Price: long @range(1..)
    StartAt: long
    EndAt: long
    @@dense(fields: [Id])
}

view ActiveShopCard(clock: bounded) {
    from ShopOfferConfig offer
    | filter ctx.now >= offer.StartAt && ctx.now < offer.EndAt
    | select { OfferId = offer.Id, Price = offer.Price, CanBuy = availability BuyShopOffer(offer.Id) }
}`,
    highlightLines: '3,10',
    lead: 'Works with any new LiveOps currency and wakes the UI at the exact start or end timestamp.',
    points: [
      {label: 'clock: bounded', text: 'Computes the exact next deadline — zero per-frame polling loops.', tone: 'gold'},
      {label: 'Zero schema churn', text: 'Launch a new weekend event currency in config → shop and verifier pick it up automatically.', tone: 'server'},
    ],
  },
  {
    id: 'liveops-budgets',
    num: '08',
    shortTitle: 'LiveOps & trace',
    title: 'Verify patches before publish. Trace bugs with 0 prod logs.',
    filename: 'CI & LiveOps CLI',
    code: `# 1. Check hot-reload safety & blast radius of a balance patch
conjure-tools content-diff --baseline v1.bin --candidate v2.bin

# 2. Check static server work, allocations, and view cascade fan-out
conjure-compiler verify Game.Server.csproj --resource-budget-mode advisory

# 3. Replay a disputed command offline (0 logging on live servers)
conjure-tools explain-provenance --sidecar Game.provenance.bin --command UpgradeGear`,
    lead: 'Hard facts fail the build with a concrete proof; optimization hints live in CI/PGO and never contradict compiler truth.',
    points: [
      {label: 'Server budgets', text: 'Shows worst-case rows, probes, 0-alloc proofs, and exact UI view cascade count.', tone: 'server'},
      {label: '0 prod overhead', text: 'Support replays any single command offline down to the exact .conjure line.', tone: 'gold'},
    ],
    interactive: 'patch-diff',
  },
];

export const CUMULATIVE_SCHEMA_LINES = TOUR_STEPS.slice(0, 7)
  .map(s => `// === ${s.num} · ${s.shortTitle} ===\n${s.code}`)
  .join('\n\n');
