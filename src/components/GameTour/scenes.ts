export type SceneId =
  | 'currencies'
  | 'aliases'
  | 'exploit'
  | 'conservation'
  | 'preview'
  | 'escrow'
  | 'shop'
  | 'liveops';

export type CodeLine = {
  text: string;
  /** Beat (0, 1, or 2) at which this line appears or highlights */
  highlightOnBeat?: number[];
  /** Special visual styling for animated bug/fix lines */
  variant?: 'normal' | 'bug' | 'fix' | 'comment';
  /** Only render on specific beats (for live code-fix animation in Scene 03) */
  onlyOnBeats?: number[];
};

export type CinemaScene = {
  id: SceneId;
  num: string;
  label: string;
  tag: string;
  durationMs: number;
  filename: string;
  lines: CodeLine[];
  captions: [string, string, string];
};

export const CINEMA_SCENES: CinemaScene[] = [
  {
    id: 'currencies',
    num: '01',
    label: 'Currencies',
    tag: 'LIVEOPS CURRENCIES',
    durationMs: 7500,
    filename: '01-economy.conjure',
    lines: [
      {text: 'table CurrencyConfig(partition: content) {'},
      {text: '    Id: int @id'},
      {text: '    Group: CurrencyGroup          // Soft | Hard | Ticket | Event', variant: 'comment'},
      {text: '    MaxCap: long @range(1..)', highlightOnBeat: [2]},
      {text: '    @@dense(fields: [Id])', highlightOnBeat: [1]},
      {text: '}'},
      {text: ''},
      {text: 'table CurrencyRow(partition: player, max_per_key: 64) {'},
      {text: '    Owner: long'},
      {text: '    CurrencyId: int @relation(CurrencyConfig.Id)'},
      {text: '    Balance: long @currency(key: CurrencyId)', highlightOnBeat: [0]},
      {text: '                  @range(0..CurrencyConfig(CurrencyId).MaxCap)', highlightOnBeat: [2]},
      {text: '    @@unique(fields: [Owner, CurrencyId])'},
      {text: '}'},
    ],
    captions: [
      'One config table and one player ledger hold every currency — LiveOps adds weekend event tokens in JSON, never in schema.',
      '@@dense is verified when content loads, compiling currency lookups straight into an O(1) flat array.',
      'Each currency’s MaxCap comes directly from CurrencyConfig — enforced everywhere with zero manual cap checks.',
    ],
  },
  {
    id: 'aliases',
    num: '02',
    label: 'Aliases',
    tag: 'NAMED ENTITIES',
    durationMs: 6500,
    filename: '01-economy.conjure',
    lines: [
      {text: '// Typed aliases work for any entity: currencies, items, counters', variant: 'comment'},
      {text: 'alias Gold        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gold)', highlightOnBeat: [1]},
      {text: 'alias Gems        = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.Gems)', highlightOnBeat: [1]},
      {text: 'alias ChestTicket = CurrencyRow(Owner == me.Id && CurrencyId == CurrencyId.IdleChestTicket)', highlightOnBeat: [1]},
      {text: 'alias DailyChests = CounterRow(Owner == me.Id && Key == CounterKey.DailyIdleChests)', highlightOnBeat: [1, 2]},
    ],
    captions: [
      'Instead of scattering magic IDs (1, 1001, "daily_chests") across 70 files, name stable entities once.',
      'The same alias syntax works for currencies, items, tickets, and counters across commands, UI, and invariants.',
      'At content load, Conjure verifies every aliased config key exists — zero runtime surprises.',
    ],
  },
  {
    id: 'exploit',
    num: '03',
    label: 'Exploit check',
    tag: 'PRE-SHIP ECONOMY VERIFIER',
    durationMs: 9000,
    filename: '01-economy.conjure',
    lines: [
      {text: 'command OpenIdleChest(hours: int, clock: monotonic_hwm) -> long {'},
      {text: '    require @hours >= 1 && @hours <= 24 else InvalidHours'},
      {text: '    require ChestTicket.Balance >= 1L else NoTicket'},
      {
        text: '    // bug: forgot to debit ChestTicket!',
        variant: 'bug',
        onlyOnBeats: [0, 1],
        highlightOnBeat: [1],
      },
      {
        text: '    update ChestTicket { Balance -= 1L }',
        variant: 'fix',
        onlyOnBeats: [2],
        highlightOnBeat: [2],
      },
      {text: '    let reward = (@hours as long) * 600L', highlightOnBeat: [0]},
      {text: '    update Gold { Balance += reward }', highlightOnBeat: [1]},
      {text: '    return reward'},
      {text: '}'},
    ],
    captions: [
      'A command forgets one line — spending the chest ticket. QA tests it once and sees +600 gold.',
      'Before launch, Conjure scans all commands and catches the infinite-gold loop in 3.1s with a 2-step replay.',
      'Add the one-line ticket debit: replaying the exact same attack is now blocked on step 2 (NoTicket).',
    ],
  },
  {
    id: 'conservation',
    num: '04',
    label: 'Invariants',
    tag: 'GEAR UPGRADES & CONSERVATION',
    durationMs: 7500,
    filename: '02-gear.conjure',
    lines: [
      {text: 'table GearUpgradeConfig(partition: content) {'},
      {text: '    Rarity: int; Level: int; GoldCost: long @range(1..)'},
      {text: '    @@unique(fields: [Rarity, Level])', highlightOnBeat: [0]},
      {text: '    @@dense(fields: [Rarity, Level])', highlightOnBeat: [0]},
      {text: '}'},
      {text: ''},
      {text: 'table PlayerGear(partition: player, origin: tracked, max_per_key: 100) {', highlightOnBeat: [2]},
      {text: '    Id: long @id; Owner: long; Rarity: int'},
      {text: '    Level: int @range(1..GearConfig(Rarity).MaxLevel)'},
      {text: '    InvestedGold: long @range(0..)', highlightOnBeat: [1]},
      {text: '}'},
      {text: ''},
      {text: 'invariant GearResetConservation {', highlightOnBeat: [1, 2]},
      {text: '    delta(Gold.Balance) + delta(PlayerGear.InvestedGold) <= 0L', highlightOnBeat: [1, 2]},
      {text: '}'},
    ],
    captions: [
      '@@unique + @@dense removes a redundant index and turns gear cost lookups into a single O(1) probe.',
      'One 3-line invariant proves across all commands that upgrading and resetting gear can never create gold.',
      'origin: tracked automatically follows purchase lineage through upgrades for clean store refunds.',
    ],
  },
  {
    id: 'preview',
    num: '05',
    label: 'UI & Preview',
    tag: 'SINGLE-SOURCE UI & PREVIEW',
    durationMs: 8000,
    filename: '02-gear.conjure',
    lines: [
      {text: 'view GearUpgradeCard(gearId: long) {'},
      {text: '    from PlayerGear gear'},
      {text: '    | filter gear.Id == @gearId && gear.Owner == me.Id'},
      {text: '    | left join GearUpgradeConfig next ('},
      {text: '        next.Rarity == gear.Rarity && next.Level == gear.Level + 1'},
      {text: '      )'},
      {text: '    | select {'},
      {text: '        Level      = gear.Level,'},
      {text: '        NextCost   = next.GoldCost,'},
      {text: '        CanUpgrade = availability UpgradeGear(gear.Id)', highlightOnBeat: [0, 1, 2]},
      {text: '      }'},
      {text: '}'},
    ],
    captions: [
      'Instead of duplicating cost checks in Unity UI, the view reads eligibility straight from UpgradeGear.',
      'store.Operations.Preview runs the real command in a rollback scope — showing exact new stats with 0 live writes.',
      'When gold drops below cost, the UI button disables automatically with InsufficientGold — zero drift.',
    ],
  },
  {
    id: 'escrow',
    num: '06',
    label: 'Clan escrow',
    tag: 'CROSS-OWNER SAFETY',
    durationMs: 8000,
    filename: '03-clan-and-shop.conjure',
    lines: [
      {text: 'table Clan(partition: clan) {'},
      {text: '    Id: long @id'},
      {text: '    Treasury: long @currency @range(0..)'},
      {text: '}'},
      {text: ''},
      {text: 'command DonateToClan(clanId: long, amount: long) -> long {'},
      {text: '    require @amount > 0L else InvalidAmount'},
      {text: '    require Gold.Balance >= @amount else InsufficientGold', highlightOnBeat: [0]},
      {text: '    require Clan clan (clan.Id == @clanId) else ClanNotFound'},
      {text: '    update Gold { Balance -= @amount }', highlightOnBeat: [0, 2]},
      {text: '    update clan { Treasury += @amount }', highlightOnBeat: [1, 2]},
      {text: '    return Gold.Balance'},
      {text: '}'},
    ],
    captions: [
      'DonateToClan touches two owners. First, Conjure places a hold on the player’s 500g so it cannot be double-spent.',
      'Even if a server node crashes mid-flight, the hold stays safe and the Clan grain commits a single decision.',
      'Once accepted, the player deduction settles idempotently — 0 lost gold, 0 dupes, 0 hand-written retry queues.',
    ],
  },
  {
    id: 'shop',
    num: '07',
    label: 'Timed shop',
    tag: 'EVENT CURRENCIES & DEADLINES',
    durationMs: 7500,
    filename: '03-clan-and-shop.conjure',
    lines: [
      {text: 'table ShopOfferConfig(partition: content) {'},
      {text: '    Id: int @id'},
      {text: '    CurrencyId: int @relation(CurrencyConfig.Id)  // Any LiveOps currency', highlightOnBeat: [0]},
      {text: '    Price: long @range(1..); StartAt: long; EndAt: long', highlightOnBeat: [1]},
      {text: '    @@dense(fields: [Id])'},
      {text: '}'},
      {text: ''},
      {text: 'view ActiveShopCard(clock: bounded) {', highlightOnBeat: [1, 2]},
      {text: '    from ShopOfferConfig offer'},
      {text: '    | filter ctx.now >= offer.StartAt && ctx.now < offer.EndAt', highlightOnBeat: [1, 2]},
      {text: '    | select { OfferId = offer.Id, Price = offer.Price,'},
      {text: '               CanBuy = availability BuyShopOffer(offer.Id) }'},
      {text: '}'},
    ],
    captions: [
      'One shop handles Gold, Gems, and any new event currency LiveOps drops into config.',
      'clock: bounded computes the exact EndAt deadline — the view sleeps with 0 per-frame polling.',
      'At the exact second the flash sale expires, one deadline event flips the offer closed.',
    ],
  },
  {
    id: 'liveops',
    num: '08',
    label: 'LiveOps & trace',
    tag: 'PATCH DIFF, BUDGETS & TRACE',
    durationMs: 8000,
    filename: 'CI & LiveOps CLI',
    lines: [
      {text: '# Check hot-reload safety & blast radius before publishing', variant: 'comment'},
      {text: 'conjure-tools content-diff --baseline v1.bin --candidate v2.bin', highlightOnBeat: [0, 1]},
      {text: ''},
      {text: '# Check server work, allocations & view cascades at build time', variant: 'comment'},
      {text: 'conjure-compiler verify Game.Server.csproj --resource-budget-mode advisory', highlightOnBeat: [1]},
      {text: ''},
      {text: '# Explain a support ticket offline (0 logging on live servers)', variant: 'comment'},
      {text: 'conjure-tools explain-provenance --sidecar Game.provenance.bin', highlightOnBeat: [2]},
    ],
    captions: [
      'Before pushing a +25% balance patch, content-diff confirms HotReloadSafe and isolates the exact cell change.',
      'The dependency graph lights up the exact 2 affected features — plus server row, probe, and 0-alloc budgets.',
      'Production C# runs with 0 trace logging; support replays any single disputed command offline down to the line.',
    ],
  },
];

export const FULL_MINI_RPG_CODE = CINEMA_SCENES.slice(0, 7)
  .map(s => {
    const body = s.lines
      .filter(l => !l.onlyOnBeats || l.onlyOnBeats.includes(2))
      .map(l => l.text)
      .join('\n');
    return `// === ${s.num} · ${s.tag} (${s.filename}) ===\n${body}`;
  })
  .join('\n\n');
