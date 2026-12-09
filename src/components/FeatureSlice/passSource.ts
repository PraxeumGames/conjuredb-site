// Excerpts from UniMemory's Ashen Paths sample: PassScreen.cs and ashen-paths.unimem.
import type {CodeTab} from '@site/src/components/CodeWindow';

export const ASHEN_PASS_BINDINGS = `Bindings.BindQuerySingle(Store.WatchPassOverview,
    overview => SetOverview(overview), () => SetOverview(null));
Bindings.BindQuerySingle(Store.WatchPassPremiumQuote,
    quote => SetQuote(quote), () => SetQuote(null));`;

export const ASHEN_PASS_OVERVIEW = `reactive query WatchPassOverview() -> PassOverviewRow[] {
    from JourneyRow journey
    | join PassLedgerRow ledger (journey.Id == ledger.Id)
    | select {
        PassXp = journey.PassXp,
        Premium = journey.Premium,
        Revision = ledger.Revision,
        PremiumPurchasedUtcTicks = ledger.PremiumPurchasedUtcTicks
      }
}`;

export const ASHEN_PASS_UI_TABS: CodeTab[] = [{
  name: 'PassScreen.cs',
  lang: 'C#',
  lines: ASHEN_PASS_BINDINGS.split('\n'),
}];

export const ASHEN_PASS_QUERY_TABS: CodeTab[] = [{
  name: 'ashen-paths.conjure',
  lang: 'SchemaDSL',
  lines: ASHEN_PASS_OVERVIEW.split('\n'),
}];
