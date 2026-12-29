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

// One continuous ~52-line real mini-RPG file that stays pinned while chapters focus its sections.
export const MINI_RPG_LINES: SchemaLine[] = [
  // Chapter 01: Currencies + Aliases (lines 1-16)
  {id: 'c1', text: '// 01 · LiveOps currencies & typed aliases', chapters: ['currencies']},
  {id: 'c2', text: 'table CurrencyConfig(partition: content) {', chapters: ['currencies']},
  {id: 'c3', text: '    Id: int @id;  Group: CurrencyGroup;  MaxCap: long @range(1..)', chapters: ['currencies']},
  {id: 'c4', text: '    @@dense(fields: [Id])', chapters: ['currencies']},
  {id: 'c5', text: '}', chapters: ['currencies']},
  {id: 'c6', text: 'table CurrencyRow(partition: player, max_per_key: 64) {', chapters: ['currencies']},
  {id: 'c7', text: '    Owner: long;  CurrencyId: int @relation(CurrencyConfig.Id)', chapters: ['currencies']},
  {id: 'c8', text: '    Balance: long @currency(key: CurrencyId)', chapters: ['currencies']},
  {id: 'c8b', text: '                  @range(0..CurrencyConfig(CurrencyId).MaxCap)', chapters: ['currencies']},
  {id: 'c9', text: '    @@unique(fields: [Owner, CurrencyId])', chapters: ['currencies']},
  {id: 'c10', text: '}', chapters: ['currencies']},
  {id: 'c11', text: 'alias Gold        = CurrencyRow(Owner == me.Id && CurrencyId == GoldId)', chapters: ['currencies', 'exploit']},
  {id: 'c12', text: 'alias ChestTicket = CurrencyRow(Owner == me.Id && CurrencyId == ChestTicketId)', chapters: ['currencies', 'exploit']},
  {id: 'sp1', text: '', chapters: []},

  // Chapter 02: OpenIdleChest (lines 14-22)
  {id: 'e1', text: '// 02 · Player command (offline client + authoritative server)', chapters: ['exploit']},
  {id: 'e2', text: 'command OpenIdleChest(hours: int, clock: monotonic_hwm) -> long {', chapters: ['exploit']},
  {id: 'e3', text: '    require @hours >= 1 && @hours <= 24 else InvalidHours', chapters: ['exploit']},
  {id: 'e4', text: '    require ChestTicket.Balance >= 1L else NoTicket', chapters: ['exploit']},
  {id: 'e5b', text: '    // BUG: forgot to debit ChestTicket — infinite gold loop!', chapters: ['exploit'], mode: 'bugOnly', tone: 'bug'},
  {id: 'e5f', text: '    update ChestTicket { Balance -= 1L }', chapters: ['exploit'], mode: 'fixOnly', tone: 'fix'},
  {id: 'e6', text: '    let reward = (@hours as long) * 600L', chapters: ['exploit']},
  {id: 'e7', text: '    update Gold { Balance += reward }', chapters: ['exploit']},
  {id: 'e8', text: '    return reward', chapters: ['exploit']},
  {id: 'e9', text: '}', chapters: ['exploit']},
  {id: 'sp2', text: '', chapters: []},

  // Chapter 03: Gear + UI availability + Invariant (lines 24-40)
  {id: 'g1', text: '// 03 · Gear upgrades, single-source UI, and conservation law', chapters: ['ui-invariant']},
  {id: 'g2', text: 'table GearUpgradeConfig(partition: content) {', chapters: ['ui-invariant', 'clan-liveops']},
  {id: 'g3', text: '    Rarity: int;  Level: int;  GoldCost: long @range(1..)', chapters: ['ui-invariant', 'clan-liveops']},
  {id: 'g4', text: '    @@unique(fields: [Rarity, Level]);  @@dense(fields: [Rarity, Level])', chapters: ['ui-invariant']},
  {id: 'g5', text: '}', chapters: ['ui-invariant', 'clan-liveops']},
  {id: 'g6', text: 'table PlayerGear(partition: player, origin: tracked, max_per_key: 100) {', chapters: ['ui-invariant']},
  {id: 'g7', text: '    Id: long @id;  Owner: long;  Rarity: int;  Level: int', chapters: ['ui-invariant']},
  {id: 'g7b', text: '    InvestedGold: long @range(0..)', chapters: ['ui-invariant']},
  {id: 'g8', text: '}', chapters: ['ui-invariant']},
  {id: 'g9', text: 'view GearUpgradeCard(gearId: long) {', chapters: ['ui-invariant', 'clan-liveops']},
  {id: 'g10', text: '    from PlayerGear g | filter g.Id == @gearId && g.Owner == me.Id', chapters: ['ui-invariant']},
  {id: 'g11', text: '    | left join GearUpgradeConfig n (n.Rarity == g.Rarity && n.Level == g.Level + 1)', chapters: ['ui-invariant']},
  {id: 'g12', text: '    | select { Level = g.Level, NextCost = n.GoldCost,', chapters: ['ui-invariant']},
  {id: 'g12b', text: '               CanUpgrade = availability UpgradeGear(g.Id) }', chapters: ['ui-invariant']},
  {id: 'g13', text: '}', chapters: ['ui-invariant']},
  {id: 'g14', text: 'invariant GearResetConservation {', chapters: ['ui-invariant']},
  {id: 'g15', text: '    delta(Gold.Balance) + delta(PlayerGear.InvestedGold) <= 0L', chapters: ['ui-invariant']},
  {id: 'g16', text: '}', chapters: ['ui-invariant']},
  {id: 'sp3', text: '', chapters: []},

  // Chapter 04: Clan escrow + Timed LiveOps shop (lines 42-53)
  {id: 'cl1', text: '// 04 · Cross-owner clan transfer & deadline-driven event shop', chapters: ['clan-liveops']},
  {id: 'cl2', text: 'table Clan(partition: clan) { Id: long @id; Treasury: long @currency @range(0..) }', chapters: ['clan-liveops']},
  {id: 'cl3', text: 'command DonateToClan(clanId: long, amount: long) {', chapters: ['clan-liveops']},
  {id: 'cl4', text: '    require @amount > 0L && Gold.Balance >= @amount else InsufficientGold', chapters: ['clan-liveops']},
  {id: 'cl5', text: '    require Clan c (c.Id == @clanId) else ClanNotFound', chapters: ['clan-liveops']},
  {id: 'cl6', text: '    update Gold { Balance -= @amount };  update c { Treasury += @amount }', chapters: ['clan-liveops']},
  {id: 'cl7', text: '}', chapters: ['clan-liveops']},
  {id: 'cl8', text: 'view ActiveShopCard(clock: bounded) {', chapters: ['clan-liveops']},
  {id: 'cl9', text: '    from ShopOfferConfig o | filter ctx.now >= o.StartAt && ctx.now < o.EndAt', chapters: ['clan-liveops']},
  {id: 'cl10', text: '    | select { OfferId = o.Id, Price = o.Price, CanBuy = availability BuyShopOffer(o.Id) }', chapters: ['clan-liveops']},
  {id: 'cl11', text: '}', chapters: ['clan-liveops']},
];
