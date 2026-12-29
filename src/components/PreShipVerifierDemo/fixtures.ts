// Real verified cases from Ashen's 503-command RPG schema,
// presented with readable labels instead of internal file paths.

export const CHEST_BEFORE_SCHEMA = `command OpenIdleHourChest(chestKind: int, hours: int) -> long {
    require @hours >= 1 && @hours <= 24 else InvalidHours
    require IdleChestCatalog chest (chest.Id == @chestKind) else MissingCatalog
    require chest.Enabled else ChestDisabled
    // Bug: forgot to spend the player's chest ticket!
    let reward = chest.BaseGoldPerHour * (@hours as long)
    let overflow = CreditCurrency(Gold, reward, false)
    require overflow == 0L else WalletCapacityExceeded
    return reward
}`;

export const CHEST_AFTER_SCHEMA = `command OpenIdleHourChest(chestKind: int, hours: int) -> long {
    require @hours >= 1 && @hours <= 24 else InvalidHours
    require IdleChestCatalog chest (chest.Id == @chestKind) else MissingCatalog
    require chest.Enabled else ChestDisabled
    // Fix: spend 1 chest ticket before crediting gold
    let spent = DebitCurrency(ChestTicket + @chestKind, 1L)
    let reward = chest.BaseGoldPerHour * (@hours as long)
    let overflow = CreditCurrency(Gold, reward, false)
    require overflow == 0L else WalletCapacityExceeded
    return reward
}`;

export const CHEST_WITNESS_JSON = `{
  "defectKind": "ArbitrageLoop",
  "netDelta": { "Gold": "+600" },
  "steps": [
    { "command": "OpenIdleHourChest", "args": { "hours": 1 }, "gold": "0 -> 600" },
    { "command": "OpenIdleHourChest", "args": { "hours": 1 }, "gold": "600 -> 1200" }
  ]
}`;

export type HazardCase = {
  id: 'divzero' | 'cast' | 'tight';
  badge: string;
  symbol: string;
  system: string;
  hazard: string;
  outcome: 'RealBug' | 'SafeBound';
  formula: string;
  inputs: {name: string; value: string}[];
  trace: {step: string; value: string; carrier: string; fault?: boolean}[];
  takeaway: string;
};

export const HAZARD_CASES: HazardCase[] = [
  {
    id: 'divzero',
    badge: 'DIVISION BY ZERO',
    symbol: 'ConsentLogSlot(seqNo, ringSize)',
    system: 'GDPR privacy audit ring buffer',
    hazard: 'Divide by zero',
    outcome: 'RealBug',
    formula: '(seqNo % ringSize) as int',
    inputs: [
      {name: 'ringSize', value: '0'},
      {name: 'seqNo', value: '-9,223,372,036,854,775,808'},
    ],
    trace: [
      {step: 'Modulo (seqNo % ringSize)', value: 'DivideByZero', carrier: '64-bit long', fault: true},
    ],
    takeaway:
      'Caught automatically across a 500-command schema. Adding require @ringSize > 0 closes the crash before it ever reaches a player.',
  },
  {
    id: 'cast',
    badge: 'HIDDEN OVERFLOW',
    symbol: 'QuestDailyBand(progress, target)',
    system: 'Daily quest reward progress formula',
    hazard: '64-bit to 32-bit cast overflow',
    outcome: 'RealBug',
    formula: '(((progress as long) * 5L) / (target as long)) as int',
    inputs: [
      {name: 'progress', value: '-2,147,483,648'},
      {name: 'target', value: '1'},
    ],
    trace: [
      {step: 'Widen progress to 64-bit', value: '-2,147,483,648', carrier: '64-bit long'},
      {step: 'Multiply by 5', value: '-10,737,418,240', carrier: '64-bit long'},
      {step: 'Divide by target (1)', value: '-10,737,418,240', carrier: '64-bit long'},
      {step: 'Cast back to 32-bit int', value: 'Overflow', carrier: '32-bit int', fault: true},
    ],
    takeaway:
      'Intermediate 64-bit math looked safe in code review, but narrowing back to 32-bit int still overflows. Every step is verified by exact replay.',
  },
  {
    id: 'tight',
    badge: 'EXACT +1 BOUND',
    symbol: 'BookMemoryId(heroId, slotIndex)',
    system: 'Hero collection memory slot ID',
    hazard: '32-bit multiply overflow',
    outcome: 'SafeBound',
    formula: 'heroId * 10 + slotIndex',
    inputs: [
      {name: 'heroId', value: '214,748,365 (safe max + 1)'},
      {name: 'slotIndex', value: '3'},
    ],
    trace: [
      {step: 'Proved safe input range for heroId', value: '[-214,748,364 .. 214,748,364]', carrier: '32-bit int'},
      {step: 'First failing input (214,748,365 * 10)', value: 'Overflow', carrier: '32-bit int', fault: true},
    ],
    takeaway:
      'Instead of vague warnings, the solver proves the exact safe integer range and verifies the very first input that breaks it.',
  },
];

export const AVAILABILITY_SNIPPET = `// Before: 65 of 386 UI views in Ashen repeated command cost checks by hand
//   canPay = wallet.Gold >= card.Gold && wallet.Ore >= card.Ore

// After: UI reads button eligibility directly from the UpgradePet command
view PetBondDetail {
    ...
    | select {
        ...,
        CanBondUp = availability UpgradePetIntent(card.OwnedId, card.Revision)
      }
}`;
