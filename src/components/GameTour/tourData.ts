export type ChapterId = 'currencies' | 'exploit' | 'ui-invariant' | 'clan-liveops';

export type SchemaLine = {
  id: string;
  text: string;
  /** Which chapter(s) bring this line into bright focus */
  chapters: ChapterId[];
  /** Optional dynamic variant for interactive bug/fix swap */
  mode?: 'always' | 'bugOnly' | 'fixOnly';
  tone?: 'bug' | 'fix';
};

export type TourChapter = {
  id: ChapterId;
  num: string;
  kicker: string;
  title: string;
  body: string;
  aside: string;
};

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: 'currencies',
    num: '01',
    kicker: 'LIVEOPS CURRENCIES & ALIASES',
    title: 'Add event tokens in config — never in schema migrations',
    body: 'Instead of hardcoding Gold, Gems, and EventTokens as separate columns, one config table holds every currency and its cap while one player ledger holds balances. Named aliases keep game rules readable with zero magic IDs.',
    aside: '@@dense compiles to an O(1) array lookup at load; @range(...MaxCap) enforces each currency’s own cap automatically.',
  },
  {
    id: 'exploit',
    num: '02',
    kicker: 'PRE-SHIP ECONOMY VERIFIER',
    title: 'Catch an infinite-gold loop before QA or players ever see it',
    body: 'Out of 500 commands, one forgets to spend a chest ticket. QA tests it once, sees +600 gold, and signs off. Before launch, Conjure explores the compiled rules and hands back the exact 2-step attack — then proves your 1-line fix kills it.',
    aside: 'No manual faucet/sink list to maintain: the verifier infers every writer of @currency directly from command bodies.',
  },
  {
    id: 'ui-invariant',
    num: '03',
    kicker: 'ZERO-DRIFT UI & CONSERVATION',
    title: 'UI buttons read the command directly — and resets can’t print gold',
    body: 'In our real RPG, 1 in 6 UI views duplicated cost and cap checks by hand. Here, the upgrade screen reads eligibility straight from UpgradeGear, previews exact balance changes with zero live DB writes, and one 3-line invariant guards gear resets.',
    aside: 'origin: tracked carries purchase lineage through upgrades for store refunds; @@unique removes redundant secondary indexes.',
  },
  {
    id: 'clan-liveops',
    num: '04',
    kicker: 'CLAN ESCROW & LIVEOPS PATCHES',
    title: 'Crash-safe transfers and balance patches with known blast radius',
    body: 'Touching player + clan partitions generates a 3-stage escrow automatically (Hold → Decide → Obligate) with zero retry queues. And before LiveOps bumps a price by +25%, content-diff confirms HotReloadSafe and lists the exact commands and screens affected.',
    aside: 'Production C# runs with 0 trace logging; support replays any single disputed command offline down to the exact line.',
  },
];

export type ConstructDoc = {
  token: string;
  kind: 'FACT' | 'OWNERSHIP' | 'ECONOMY' | 'UI & TIME' | 'LANGUAGE';
  title: string;
  body: string;
};

export const CONSTRUCT_DOCS: Record<string, ConstructDoc> = {
  'partition: content': {
    token: 'partition: content',
    kind: 'OWNERSHIP',
    title: 'Read-only LiveOps config partition',
    body: 'Baked from designer JSON/tables and shipped as immutable revision blobs. Safe to specialize at load time and hot-reload without player save migrations.',
  },
  'partition: player': {
    token: 'partition: player',
    kind: 'OWNERSHIP',
    title: 'Player-owned offline-first partition',
    body: 'Lives on the device for instant offline execution and on one Orleans grain per player on the server for authoritative replay.',
  },
  'partition: clan': {
    token: 'partition: clan',
    kind: 'OWNERSHIP',
    title: 'Shared clan partition',
    body: 'Owned by a dedicated clan grain on the server. Commands touching player + clan automatically compile to a 3-stage escrow (Hold → Decide → Obligate).',
  },
  '@@dense': {
    token: '@@dense',
    kind: 'FACT',
    title: 'Verified dense key domain → O(1) array',
    body: 'Checked when content loads: if IDs form a compact range, the compiler uses a flat array slot map instead of hash probing. Violating it refuses the bad content pack.',
  },
  '@@unique': {
    token: '@@unique',
    kind: 'FACT',
    title: 'Enforced uniqueness fact',
    body: 'Guaranteed at commit and content load. Lets the planner eliminate redundant indexes and emit single-row O(1) lookups.',
  },
  '@currency': {
    token: '@currency',
    kind: 'ECONOMY',
    title: 'Keyed economy currency ledger',
    body: 'Tracks every active currency from CurrencyConfig (including newly added LiveOps event tokens) in verify-economy, plus paid/free buckets and overflow escrow for refunds.',
  },
  '@range': {
    token: '@range',
    kind: 'FACT',
    title: 'Static & config-bound numeric range',
    body: 'Enforces min/max bounds at commit and feeds infer-bounds. Can reference a config column (CurrencyConfig(CurrencyId).MaxCap) so caps live in LiveOps config, not hardcoded.',
  },
  max_per_key: {
    token: 'max_per_key',
    kind: 'FACT',
    title: 'Per-owner row capacity cap',
    body: 'Prevents unbounded per-player table growth at commit and gives the static resource-budget analyzer a proven upper bound on scans and memory.',
  },
  alias: {
    token: 'alias',
    kind: 'LANGUAGE',
    title: 'Universal typed entity alias',
    body: 'Names stable IDs for any entity — currencies, items, tickets, counters, or fixed configs — eliminating magic numbers. Verified to exist at content load.',
  },
  'clock: monotonic_hwm': {
    token: 'clock: monotonic_hwm',
    kind: 'UI & TIME',
    title: 'Monotonic server-clock contract',
    body: 'Compile-time assertion that time-dependent command logic cannot silently regress if a device clock moves backward.',
  },
  'clock: bounded': {
    token: 'clock: bounded',
    kind: 'UI & TIME',
    title: 'Event-driven deadline view (0 polling)',
    body: 'Compiler extracts exact StartAt / EndAt bounds on ctx.now and schedules one NextChangeAt wake-up event instead of polling every frame.',
  },
  'origin: tracked': {
    token: 'origin: tracked',
    kind: 'ECONOMY',
    title: 'Automatic purchase lineage tracking',
    body: 'Propagates store purchase origin through upgrades and crafting so refund handlers can freeze or reclaim items without double-charging.',
  },
  availability: {
    token: 'availability',
    kind: 'UI & TIME',
    title: 'Single-source command availability',
    body: 'Slices the command’s read-only require prefix into a live 4-state UI check (Available / Unavailable(error) / Unknown) so UI buttons can never drift from server rules.',
  },
  invariant: {
    token: 'invariant',
    kind: 'ECONOMY',
    title: 'Cross-table conservation law',
    body: 'Checked across command sequences by verify-economy (catching dupes with a minimal replay witness). Stripped before client and network codegen — 0 bytes in shipped builds.',
  },
};

// One continuous, idiomatic multi-line mini-RPG schema (1 field/statement per line, zero cramming).
export const MINI_RPG_LINES: SchemaLine[] = [
  // Chapter 01: Currencies + Aliases
  {id: 'c1', text: '// 01 · LiveOps currencies & typed aliases', chapters: ['currencies']},
  {id: 'c2', text: 'table CurrencyConfig(partition: content) {', chapters: ['currencies']},
  {id: 'c3', text: '    Id: int @id', chapters: ['currencies']},
  {id: 'c4', text: '    Group: CurrencyGroup            // Soft | Hard | Ticket | Event', chapters: ['currencies']},
  {id: 'c5', text: '    MaxCap: long @range(1..)', chapters: ['currencies']},
  {id: 'c6', text: '    @@dense(fields: [Id])', chapters: ['currencies']},
  {id: 'c7', text: '}', chapters: ['currencies']},
  {id: 'c_sp1', text: '', chapters: []},
  {id: 'c8', text: 'table CurrencyRow(partition: player, max_per_key: 64) {', chapters: ['currencies']},
  {id: 'c9', text: '    Owner: long', chapters: ['currencies']},
  {id: 'c10', text: '    CurrencyId: int @relation(CurrencyConfig.Id)', chapters: ['currencies']},
  {id: 'c11', text: '    Balance: long @currency(key: CurrencyId)', chapters: ['currencies']},
  {id: 'c12', text: '                  @range(0..CurrencyConfig(CurrencyId).MaxCap)', chapters: ['currencies']},
  {id: 'c13', text: '    @@unique(fields: [Owner, CurrencyId])', chapters: ['currencies']},
  {id: 'c14', text: '}', chapters: ['currencies']},
  {id: 'c_sp2', text: '', chapters: []},
  {id: 'c15', text: 'alias Gold        = CurrencyRow(Owner == me.Id && CurrencyId == GoldId)', chapters: ['currencies']},
  {id: 'c16', text: 'alias ChestTicket = CurrencyRow(Owner == me.Id && CurrencyId == ChestTicketId)', chapters: ['currencies']},
  {id: 'sp1', text: '', chapters: []},

  // Chapter 02: OpenIdleChest
  {id: 'e1', text: '// 02 · Player command (offline client + authoritative server)', chapters: ['exploit']},
  {id: 'e2', text: 'command OpenIdleChest(hours: int, clock: monotonic_hwm) -> long {', chapters: ['exploit']},
  {id: 'e3', text: '    require @hours >= 1 && @hours <= 24 else InvalidHours', chapters: ['exploit']},
  {id: 'e4', text: '    require ChestTicket.Balance >= 1L else NoTicket', chapters: ['exploit']},
  {
    id: 'e5b',
    text: '    // BUG: forgot to debit ChestTicket — infinite gold loop!',
    chapters: ['exploit'],
    mode: 'bugOnly',
    tone: 'bug',
  },
  {
    id: 'e5f',
    text: '    update ChestTicket { Balance -= 1L }',
    chapters: ['exploit'],
    mode: 'fixOnly',
    tone: 'fix',
  },
  {id: 'e6', text: '    let reward = (@hours as long) * 600L', chapters: ['exploit']},
  {id: 'e7', text: '    update Gold { Balance += reward }', chapters: ['exploit']},
  {id: 'e8', text: '    return reward', chapters: ['exploit']},
  {id: 'e9', text: '}', chapters: ['exploit']},
  {id: 'sp2', text: '', chapters: []},

  // Chapter 03: Gear + UI availability + Invariant
  {id: 'g1', text: '// 03 · Gear upgrades, single-source UI, and conservation law', chapters: ['ui-invariant']},
  {id: 'g2', text: 'table GearUpgradeConfig(partition: content) {', chapters: ['ui-invariant']},
  {id: 'g3', text: '    Rarity: int', chapters: ['ui-invariant']},
  {id: 'g4', text: '    Level: int', chapters: ['ui-invariant']},
  {id: 'g5', text: '    GoldCost: long @range(1..)', chapters: ['ui-invariant']},
  {id: 'g6', text: '    @@unique(fields: [Rarity, Level])', chapters: ['ui-invariant']},
  {id: 'g7', text: '    @@dense(fields: [Rarity, Level])', chapters: ['ui-invariant']},
  {id: 'g8', text: '}', chapters: ['ui-invariant']},
  {id: 'g_sp1', text: '', chapters: []},
  {id: 'g9', text: 'table PlayerGear(partition: player, origin: tracked, max_per_key: 100) {', chapters: ['ui-invariant']},
  {id: 'g10', text: '    Id: long @id', chapters: ['ui-invariant']},
  {id: 'g11', text: '    Owner: long', chapters: ['ui-invariant']},
  {id: 'g12', text: '    Rarity: int', chapters: ['ui-invariant']},
  {id: 'g13', text: '    Level: int @range(1..GearConfig(Rarity).MaxLevel)', chapters: ['ui-invariant']},
  {id: 'g14', text: '    InvestedGold: long @range(0..)', chapters: ['ui-invariant']},
  {id: 'g15', text: '}', chapters: ['ui-invariant']},
  {id: 'g_sp2', text: '', chapters: []},
  {id: 'g16', text: 'view GearUpgradeCard(gearId: long) {', chapters: ['ui-invariant']},
  {id: 'g17', text: '    from PlayerGear gear', chapters: ['ui-invariant']},
  {id: 'g18', text: '    | filter gear.Id == @gearId && gear.Owner == me.Id', chapters: ['ui-invariant']},
  {id: 'g19', text: '    | left join GearUpgradeConfig next (', chapters: ['ui-invariant']},
  {id: 'g20', text: '        next.Rarity == gear.Rarity && next.Level == gear.Level + 1', chapters: ['ui-invariant']},
  {id: 'g21', text: '      )', chapters: ['ui-invariant']},
  {id: 'g22', text: '    | select {', chapters: ['ui-invariant']},
  {id: 'g23', text: '        Level      = gear.Level,', chapters: ['ui-invariant']},
  {id: 'g24', text: '        NextCost   = next.GoldCost,', chapters: ['ui-invariant']},
  {id: 'g25', text: '        CanUpgrade = availability UpgradeGear(gear.Id)', chapters: ['ui-invariant']},
  {id: 'g26', text: '      }', chapters: ['ui-invariant']},
  {id: 'g27', text: '}', chapters: ['ui-invariant']},
  {id: 'g_sp3', text: '', chapters: []},
  {id: 'g28', text: 'invariant GearResetConservation {', chapters: ['ui-invariant']},
  {id: 'g29', text: '    delta(Gold.Balance) + delta(PlayerGear.InvestedGold) <= 0L', chapters: ['ui-invariant']},
  {id: 'g30', text: '}', chapters: ['ui-invariant']},
  {id: 'sp3', text: '', chapters: []},

  // Chapter 04: Clan escrow + Timed LiveOps shop
  {id: 'cl1', text: '// 04 · Cross-owner clan transfer & deadline-driven event shop', chapters: ['clan-liveops']},
  {id: 'cl2', text: 'table Clan(partition: clan) {', chapters: ['clan-liveops']},
  {id: 'cl3', text: '    Id: long @id', chapters: ['clan-liveops']},
  {id: 'cl4', text: '    Treasury: long @currency @range(0..)', chapters: ['clan-liveops']},
  {id: 'cl5', text: '}', chapters: ['clan-liveops']},
  {id: 'cl_sp1', text: '', chapters: []},
  {id: 'cl6', text: 'command DonateToClan(clanId: long, amount: long) {', chapters: ['clan-liveops']},
  {id: 'cl7', text: '    require @amount > 0L else InvalidAmount', chapters: ['clan-liveops']},
  {id: 'cl8', text: '    require Gold.Balance >= @amount else InsufficientGold', chapters: ['clan-liveops']},
  {id: 'cl9', text: '    require Clan clan (clan.Id == @clanId) else ClanNotFound', chapters: ['clan-liveops']},
  {id: 'cl10', text: '    update Gold { Balance -= @amount }', chapters: ['clan-liveops']},
  {id: 'cl11', text: '    update clan { Treasury += @amount }', chapters: ['clan-liveops']},
  {id: 'cl12', text: '}', chapters: ['clan-liveops']},
  {id: 'cl_sp2', text: '', chapters: []},
  {id: 'cl13', text: 'view ActiveShopCard(clock: bounded) {', chapters: ['clan-liveops']},
  {id: 'cl14', text: '    from ShopOfferConfig offer', chapters: ['clan-liveops']},
  {id: 'cl15', text: '    | filter ctx.now >= offer.StartAt && ctx.now < offer.EndAt', chapters: ['clan-liveops']},
  {id: 'cl16', text: '    | select {', chapters: ['clan-liveops']},
  {id: 'cl17', text: '        OfferId = offer.Id,', chapters: ['clan-liveops']},
  {id: 'cl18', text: '        Price   = offer.Price,', chapters: ['clan-liveops']},
  {id: 'cl19', text: '        CanBuy  = availability BuyShopOffer(offer.Id)', chapters: ['clan-liveops']},
  {id: 'cl20', text: '      }', chapters: ['clan-liveops']},
  {id: 'cl21', text: '}', chapters: ['clan-liveops']},
];
