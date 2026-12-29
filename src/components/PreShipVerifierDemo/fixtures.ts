// Real verified fixtures from the AshenDistributed pre-ship verifier runs.
// Public spelling uses Conjure / .conjure conventions.

export const CHEST_BEFORE_SCHEMA = `command ProdOpenIdleHourChest(chestKind: int, hours: int) -> long {
    require @hours >= 1 && @hours <= 24 else ProdInvalidHours
    require ProdIdleChestCatalogRow cfg (cfg.ChestKind == @chestKind)
        else ProdMissingIdleChestCatalog
    require cfg.Enabled else ProdIdleChestDisabled
    // Missing: no entitlement ticket is debited!
    let reward = (@hours as long) * 600L
    call ProdCreditCurrency(1, reward)
    return reward
}`;

export const CHEST_AFTER_SCHEMA = `command ProdOpenIdleHourChest(chestKind: int, hours: int) -> long {
    require @hours >= 1 && @hours <= 24 else ProdInvalidHours
    require ProdIdleChestCatalogRow cfg (cfg.ChestKind == @chestKind)
        else ProdMissingIdleChestCatalog
    require cfg.Enabled else ProdIdleChestDisabled
    // Fix: consume 1 chest entitlement token before crediting gold
    call ProdDebitCurrency(1000 + @chestKind, 1L)
    let reward = (@hours as long) * 600L
    call ProdCreditCurrency(1, reward)
    return reward
}`;

export const CHEST_WITNESS_JSON = `{
  "ruleId": "ECON_ARB_ProdOpenIdleHourChest",
  "defectKind": "ArbitrageLoop",
  "netDelta": { "Gold": "+600" },
  "steps": [
    { "command": "ProdOpenIdleHourChest", "args": { "hours": 1 }, "gold": "0 -> 600" },
    { "command": "ProdOpenIdleHourChest", "args": { "hours": 1 }, "gold": "600 -> 1200" }
  ]
}`;

export type HazardCase = {
  id: 'divzero' | 'cast' | 'tight';
  badge: string;
  symbol: string;
  file: string;
  hazard: string;
  outcome: 'RealViolationWitness' | 'SufficientSafeBound';
  formula: string;
  inputs: {name: string; value: string}[];
  trace: {step: string; value: string; carrier: string; fault?: boolean}[];
  takeaway: string;
};

export const HAZARD_CASES: HazardCase[] = [
  {
    id: 'divzero',
    badge: 'DIVISION BY ZERO',
    symbol: 'ProdConsentRingSlot(seqNo, ringSize)',
    file: 'prod-f17-gdpr-privacy.conjure',
    hazard: 'DivisionByZero',
    outcome: 'RealViolationWitness',
    formula: '((seqNo % ringSize) as int)',
    inputs: [
      {name: 'ringSize', value: '0'},
      {name: 'seqNo', value: '-9,223,372,036,854,775,808'},
    ],
    trace: [
      {step: 'ArithmeticModulo (seqNo % ringSize)', value: 'DivideByZero', carrier: 'Int64', fault: true},
    ],
    takeaway:
      'Caught automatically on a 74-file production schema. Adding require @ringSize > 0 closes the crash before it ever reaches a player.',
  },
  {
    id: 'cast',
    badge: 'NARROWING OVERFLOW',
    symbol: 'QuestDailyBand(progress, target)',
    file: 'views-reward-credit.conjure',
    hazard: 'CheckedCastOverflow',
    outcome: 'RealViolationWitness',
    formula: '(((progress as long) * 5L) / (target as long)) as int',
    inputs: [
      {name: 'progress', value: '-2,147,483,648'},
      {name: 'target', value: '1'},
    ],
    trace: [
      {step: 'Cast progress -> Int64', value: '-2,147,483,648', carrier: 'Int64'},
      {step: 'Multiply by 5L', value: '-10,737,418,240', carrier: 'Int64'},
      {step: 'Divide by 1L', value: '-10,737,418,240', carrier: 'Int64'},
      {step: 'Cast result -> Int32', value: 'Overflow', carrier: 'Int32', fault: true},
    ],
    takeaway:
      'Intermediate 64-bit math looked safe to a human reviewer, but narrowing back to 32-bit int still overflows. Exact replay verified every step.',
  },
  {
    id: 'tight',
    badge: 'TIGHT +1 PROOF',
    symbol: 'RecoverBookMemoryIntent:memoryId',
    file: 'ashen-paths.conjure',
    hazard: 'CheckedBinaryOverflow',
    outcome: 'SufficientSafeBound',
    formula: 'heroId * 10 + slotIndex',
    inputs: [
      {name: 'heroId', value: '214,748,365 (safe max + 1)'},
      {name: 'slotIndex', value: '3'},
    ],
    trace: [
      {step: 'Proved safe domain for heroId', value: '[-214,748,364, 214,748,364]', carrier: 'Int32'},
      {step: 'Exact +1 witness (214,748,365 * 10)', value: 'Overflow', carrier: 'Int32', fault: true},
    ],
    takeaway:
      'Instead of guessing, the solver proves the exact safe integer interval and verifies the first failing input (+1 beyond the bound).',
  },
];

export const AVAILABILITY_SNIPPET = `// Before: 65 of 386 UI views in Ashen duplicated command guards by hand
//   canPay = wallet.Gold >= card.Gold && wallet.Ore >= card.Ore

// After: UI reads eligibility directly from the compiled command rule
view PetBondDetail {
    ...
    | select {
        ...,
        CanBondUp = availability UpgradePetIntent(card.OwnedId, card.Revision)
      }
}`;
