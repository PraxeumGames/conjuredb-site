import {useState, type ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import {SHOP_FACTS, SHOP_QUERY, BUY, TABLES} from './schemaExample';
import {PAYMENT_FACTS, PAYMENT_BUTTON, BUY_SPLIT, PAYMENT_TABLES} from './splitExample';
import styles from './styles.module.css';

const ITEMS = {
  stone: {name: 'Rune Shard', stock: 3},
  cache: {name: 'Ember Cache', stock: 2},
  fragment: {name: 'Ash Fragment', stock: 2},
  chest: {name: 'Supply Chest', stock: 4}
} as const;
type Item = keyof typeof ITEMS;
const CURRENCIES = [
  {id: 1, name: 'Gold', iconKey: 'gold', initialBalance: 200},
  {id: 2, name: 'Gems', iconKey: 'gems', initialBalance: 110},
  {id: 3, name: 'Guild Marks', iconKey: 'guild', initialBalance: 25},
] as const;
type CurrencyId = (typeof CURRENCIES)[number]['id'];
const currencyById = Object.fromEntries(CURRENCIES.map(c => [c.id, c])) as Record<CurrencyId, (typeof CURRENCIES)[number]>;
const SECTIONS = [
  {id: 'all', label: 'All', sectionId: null},
  {id: 'featured', label: 'Featured', sectionId: 1},
  {id: 'runes', label: 'Runes', sectionId: 2},
  {id: 'materials', label: 'Materials', sectionId: 3},
] as const;
type Section = (typeof SECTIONS)[number]['id'];

const OFFERS = [
  {id: 1, item: 'stone', section: 'runes', quantity: 1, price: 45, currencyId: 1},
  {id: 2, item: 'stone', section: 'runes', quantity: 3, price: 20, currencyId: 2},
  {id: 3, item: 'cache', section: 'materials', quantity: 1, price: 12, currencyId: 2},
  {id: 4, item: 'fragment', section: 'materials', quantity: 1, price: 15, currencyId: 3},
] as const;
const CURRENCY_CONFIG = [
  '{',
  '  "currencies": [',
  ...CURRENCIES.map(({id, name, iconKey}, i) =>
    '    ' + JSON.stringify({id, name, iconKey}) + (i < CURRENCIES.length - 1 ? ',' : '')),
  '  ],',
  '  "offers": [',
  ...OFFERS.map(({id, section, currencyId, price}, i) =>
    '    ' + JSON.stringify({id, sectionId: SECTIONS.find(tab => tab.id === section)?.sectionId, currencyId, price}) + (i < OFFERS.length - 1 ? ',' : '')),
  '  ]',
  '}'
].join('\n');
const RESOURCES = {
  ...currencyById,
  4: {name: 'Rewarded ad allowance'},
  5: {name: 'Supply keys'},
} as const;
type ResourceId = keyof typeof RESOURCES;
const PAYMENT_OPTIONS = [
  {id: 51, slot: 1, priority: 1, resourceId: 4, amount: 1, needsAdProof: true, label: 'Watch ad'},
  {id: 52, slot: 1, priority: 2, resourceId: 5, amount: 1, needsAdProof: false, label: 'Use 1 key'},
  {id: 53, slot: 2, priority: 1, resourceId: 2, amount: 80, needsAdProof: false, label: 'Buy for 80 gems'},
] as const;
type Option = (typeof PAYMENT_OPTIONS)[number];
const PAYMENT_CONFIG = '[\n' + PAYMENT_OPTIONS.map((p, index) =>
  `  { "offerId": 5, "id": ${p.id}, "slot": ${p.slot}, "priority": ${p.priority},\n` +
  `    "resourceId": ${p.resourceId}, "amount": ${p.amount}, "needsAdProof": ${p.needsAdProof} }` +
  (index < PAYMENT_OPTIONS.length - 1 ? ',' : '')
).join('\n') + '\n]';

type Offer = (typeof OFFERS)[number];
type Change = {label: string; cards: number; wallet: string; stock: string; bag: string};
type Shop = {balances: Record<ResourceId, number>; stock: Record<Item, number>; bag: Record<Item, number>; change: Change | null; pendingAd: number | null};
const initial = (): Shop => ({
  balances: {...Object.fromEntries(CURRENCIES.map(c => [c.id, c.initialBalance])), 4: 1, 5: 1} as Record<ResourceId, number>,
  stock: {stone: 3, cache: 2, fragment: 2, chest: 4}, bag: {stone: 0, cache: 0, fragment: 0, chest: 0}, change: null, pendingAd: null
});
const canBuy = (state: Shop, o: Offer) => state.stock[o.item] >= o.quantity && state.balances[o.currencyId] >= o.price;
const changedCards = (before: Shop, after: Shop) =>
  OFFERS.filter(o => before.stock[o.item] !== after.stock[o.item] || canBuy(before, o) !== canBuy(after, o)).length;

function paymentForSlot(state: Shop, slot: number): Option | undefined {
  if (state.stock.chest < 1) return undefined;
  return PAYMENT_OPTIONS.filter(option => option.slot === slot && state.balances[option.resourceId] >= option.amount)
    .sort((a,b) => a.priority - b.priority || a.id - b.id)[0];
}

function redeem(state: Shop, expected: Option, verifiedAd: boolean): Shop {
  if (paymentForSlot(state, expected.slot)?.id !== expected.id) return state;
  if (expected.needsAdProof && (!verifiedAd || state.pendingAd !== expected.id)) return state;
  const previous = state.balances[expected.resourceId];
  const next = {
    ...state,
    pendingAd: expected.needsAdProof ? null : state.pendingAd,
    balances: {...state.balances, [expected.resourceId]: previous - expected.amount},
    stock: {...state.stock, chest: state.stock.chest - 1},
    bag: {...state.bag, chest: state.bag.chest + 1},
  };
  return {...next, change: {
    label: 'Received 1 Supply Chest',
    cards: changedCards(state,next),
    wallet: `${RESOURCES[expected.resourceId].name}: ${previous} → ${next.balances[expected.resourceId]}`,
    stock: `Supply Chest: ${state.stock.chest} → ${next.stock.chest}`,
    bag: `Supply Chest: ${state.bag.chest} → ${next.bag.chest}`,
  }};
}

export default function ReactiveScreen(): ReactNode {
  const [pane, setPane] = useState<'play' | 'code'>('play');
  const [section, setSection] = useState<Section>('all');
  const [codeTopic, setCodeTopic] = useState<'payment' | 'currencies' | 'binding' | 'data'>('payment');
  const [shop, setShop] = useState<Shop>(initial);
  const art = useBaseUrl('/img/ashen-shop/');
  const visibleOffers = OFFERS.filter(offer => section === 'all' || offer.section === section);
  const showFeatured = section === 'all' || section === 'featured';
  const sectionHint = section === 'runes'
    ? 'Buy one Rune Shard with gold. Both rune offers draw from the same shelf, so the gem pack can sell out while you still have enough gems.'
    : section === 'materials'
      ? 'Try the Ember Cache and Ash Fragment. Each spends its own currency and updates the same bag.'
      : 'Watch the Supply Chest’s ad and confirm it here. Only the left button changes to a key. The 80-gem route stays available as long as you can afford it.';
  const promo = paymentForSlot(shop,1);
  const premium = paymentForSlot(shop,2);

  function activate(expected: Option) {
    setShop(prev => {
      if (paymentForSlot(prev, expected.slot)?.id !== expected.id) return prev;
      return expected.needsAdProof
        ? (prev.pendingAd === null ? {...prev, pendingAd: expected.id} : prev)
        : redeem(prev, expected, false);
    });
  }

  function confirmAd() {
    setShop(prev => {
      const expected = PAYMENT_OPTIONS.find(p => p.id === prev.pendingAd);
      if (!expected?.needsAdProof) return prev;
      return {...redeem(prev, expected, true), pendingAd: null};
    });
  }

  function buy(offerId: number) {
    const offer = OFFERS.find(o => o.id === offerId);
    if (!offer) return;
    const currency = currencyById[offer.currencyId];
    setShop(prev => {
      if (!canBuy(prev, offer)) return prev;
      const next = {
        ...prev,
        balances: {...prev.balances, [offer.currencyId]: prev.balances[offer.currencyId] - offer.price},
        stock: {...prev.stock, [offer.item]: prev.stock[offer.item] - offer.quantity},
        bag: {...prev.bag, [offer.item]: prev.bag[offer.item] + offer.quantity},
        change: null,
      };
      return {...next, change: {
        label: `Bought ${offer.quantity} × ${ITEMS[offer.item].name}`,
        cards: changedCards(prev,next),
        wallet: `${currency.name}: ${prev.balances[offer.currencyId]} → ${next.balances[offer.currencyId]}`,
        stock: `${ITEMS[offer.item].name}: ${prev.stock[offer.item]} → ${next.stock[offer.item]}`,
        bag: `${ITEMS[offer.item].name}: ${prev.bag[offer.item]} → ${next.bag[offer.item]}`,
      }};
    });
  }

  function restock() {
    setShop(prev => {
      const next = {...prev, stock: {...prev.stock, stone: prev.stock.stone + 3}};
      return {...next, change: {
        label: 'Restocked 3 Rune Shards',
        cards: changedCards(prev,next),
        wallet: 'Unchanged', stock: `Rune Shard: ${prev.stock.stone} → ${next.stock.stone}`, bag: 'Unchanged',
      }};
    });
  }

  return (
    <div className={styles.board}>
      <div className={styles.top}>
        <span className={styles.kicker}>ASHEN PATHS / EQUIPMENT SHOP</span>
        <div className={styles.tabs} role="group" aria-label="Shop demo view">
          <button type="button" aria-pressed={pane === 'play'} onClick={() => setPane('play')}>Try it</button>
          <button type="button" aria-pressed={pane === 'code'} onClick={() => setPane('code')}>Code</button>
        </div>
      </div>
      {pane === 'play' ? (
        <div className={styles.layout}>
          <div className={styles.shop}>
            <div className={styles.banner} style={{backgroundImage: `linear-gradient(90deg,#1d1424ef,#1e14265e 63%,#1e142612),url("${art}market.webp")`}}>
              <div><span className={styles.kicker}>IRONWOOD KEEP</span><h4>The Ember Quartermaster</h4></div>
              <div className={styles.purse} aria-label="Your wallet" aria-live="polite">
                {CURRENCIES.map(currency => <div key={currency.id} className={styles.walletCurrency}>
                  <span><img src={`${art}${currency.iconKey}.webp`} alt="" width="24" height="24" /><strong data-currency={currency.id}>{shop.balances[currency.id]}</strong></span>
                  <small>{currency.name}</small>
                </div>)}
              </div>
            </div>
            <div className={styles.sections} role="group" aria-label="Shop sections">
              {SECTIONS.map(category => <button
                key={category.id}
                type="button"
                aria-pressed={section === category.id}
                aria-controls="shop-section-offers"
                onClick={() => setSection(category.id)}>
                {category.label}
              </button>)}
            </div>
            <div id="shop-section-offers" className={styles.shelf} data-section={section}>
            {showFeatured && <section className={styles.featured} aria-label="Supply Chest offer">

              <img src={`${art}chest.webp`} alt="" width="98" height="98" />
              <div className={styles.chestCopy}>
                <span className={styles.kicker}>FEATURED OFFER</span>
                <h5>Supply Chest</h5>
                <p>{shop.stock.chest} left · {shop.balances[4]} ad available · {shop.balances[5]} key left</p>
                <div className={styles.splitButtons} aria-label="Supply Chest actions">
                  {promo && <button type="button" className={styles.buy} data-payment-slot="promo" disabled={shop.pendingAd !== null} onClick={() => activate(promo)}>
                    {shop.pendingAd !== null ? 'Awaiting ad confirmation' : promo.label}
                  </button>}
                  {premium ? <button type="button" className={styles.buy} data-payment-slot="premium" onClick={() => activate(premium)}>{premium.label}</button>
                    : <button type="button" className={styles.buy} data-payment-slot="premium" disabled>
                      {shop.stock.chest === 0 ? 'Sold out' : 'Not enough gems'}
                    </button>}
                </div>
              </div>
            </section>}
            {visibleOffers.length > 0 && <ul className={styles.offers} aria-label="Offers">
              {visibleOffers.map(offer => {
                const currency = currencyById[offer.currencyId];
                const remaining = shop.stock[offer.item];
                const enoughStock = remaining >= offer.quantity;
                return <li key={offer.id} data-offer={offer.id} className={styles.offer} data-shared={offer.item === 'stone'}>
                  <div className={styles.itemArt}>
                    <img src={`${art}${offer.item}.webp`} alt="" width="115" height="115" loading="lazy" />
                    {offer.quantity > 1 && <span className={styles.badge}>PACK OF {offer.quantity}</span>}
                  </div>
                  <div className={styles.itemCopy}>
                    <small>{offer.item === 'stone' ? 'Shared shelf' : 'Materials'}</small>
                    <strong>{ITEMS[offer.item].name} ×{offer.quantity}</strong>
                    <div className={styles.cost}>
                      <img src={`${art}${currency.iconKey}.webp`} alt="" width="18" height="18" /><span>{offer.price} {currency.name}</span>
                    </div>
                    <small>{remaining} left on shelf</small>
                    <button type="button" className={styles.buy} disabled={!canBuy(shop,offer)} aria-label={`Buy ${offer.quantity} ${ITEMS[offer.item].name}`} onClick={() => buy(offer.id)}>
                      {!enoughStock ? (remaining === 0 ? 'Sold out' : `Needs ${offer.quantity} in stock`) : shop.balances[offer.currencyId] < offer.price ? `Not enough ${currency.name.toLowerCase()}` : 'Buy'}
                    </button>
                  </div>
                </li>;
              })}
            </ul>}
            </div>
            <div className={styles.bag} aria-live="polite">
              <strong>In your bag</strong>
              {(Object.keys(ITEMS) as Item[]).filter(key => key === 'stone' || shop.bag[key] > 0).map(key =>
                <span key={key}><img src={`${art}${key}.webp`} alt="" width="21" height="21" /> {ITEMS[key].name} <b data-bag={key}>×{shop.bag[key]}</b></span>)}
            </div>
          </div>
          <aside className={styles.console} aria-label="Shop transaction">
            <span className={styles.kicker}>SIMULATION CONTROLS</span>
            <div className={styles.events}>
              {shop.pendingAd !== null && <>
                <button type="button" className={styles.adConfirm} onClick={confirmAd}>Confirm simulated ad</button>
                <button type="button" onClick={() => setShop(prev => ({...prev, pendingAd: null}))}>Cancel ad</button>
              </>}
              <button type="button" onClick={restock}>Restock Rune Shards · +3</button>
              <button type="button" onClick={() => setShop(initial())}>Reset shop</button>
            </div>
            <div className={styles.trace} aria-live="polite">
              <span className={styles.kicker}>{shop.change ? 'ONE COMMIT' : 'WHAT TO TRY'}</span>
              {!shop.change ? <p>{sectionHint}</p> : <>
                <p><strong>{shop.change.label}</strong></p>
                <dl>
                  <div><dt>Wallet</dt><dd>{shop.change.wallet}</dd></div>
                  <div><dt>Stock</dt><dd>{shop.change.stock}</dd></div>
                  <div><dt>Bag</dt><dd>{shop.change.bag}</dd></div>
                </dl>
                <p><strong>{shop.change.cards} of {OFFERS.length}</strong> other offer cards changed. The chest shares one stock count across both buttons.</p>
              </>}
            </div>
          </aside>
        </div>
      ) : (
        <div className={styles.code}>
          <div className={styles.tabs} role="group" aria-label="Shop code examples">
            <button type="button" aria-pressed={codeTopic === 'payment'} onClick={() => setCodeTopic('payment')}>Payment priorities</button>
            <button type="button" aria-pressed={codeTopic === 'currencies'} onClick={() => setCodeTopic('currencies')}>Currency IDs</button>
            <button type="button" aria-pressed={codeTopic === 'binding'} onClick={() => setCodeTopic('binding')}>UI Binding</button>
            <button type="button" aria-pressed={codeTopic === 'data'} onClick={() => setCodeTopic('data')}>Data Model</button>
          </div>
          {codeTopic === 'payment' ? <>
            <p>Each row has a slot and a priority. The reactive query takes the first payable option <strong>for one slot</strong>. The game binds it twice; it doesn’t pick the two cheapest or the two earliest options across the entire offer.</p>
            <div className={styles.codeGrid}>
              <div>
                <CodeBlock language="conjure" showLineNumbers title="1 · Select the first available action per slot">{PAYMENT_BUTTON}</CodeBlock>
                <CodeBlock language="conjure" showLineNumbers title="2 · Join options to their wallet, offer, and stock">{PAYMENT_FACTS}</CodeBlock>
              </div>
              <div>
                <CodeBlock language="conjure" showLineNumbers title="3 · Recheck the exact button before spending">{BUY_SPLIT}</CodeBlock>
              </div>
            </div>
            <p>The ad provider is simulated here. A real integration would insert a trusted, single-use proof after verification; opening an ad never grants the chest or spends gems.</p>
          </> : codeTopic === 'currencies' ? <>
          <span className={styles.kicker}>ONE BUY COMMAND · ANY CURRENCY</span>
          <p>Offers store a price and a CurrencyId. The command finds the balance with that currency ID in the offer’s wallet. Adding a currency means adding catalog and balance rows, not another branch in BuyOffer.</p>
          <div className={styles.codeGrid}>
            <div>
              <CodeBlock language="conjure" showLineNumbers title="1 · Join catalog, stock, and the matching balance">{SHOP_FACTS}</CodeBlock>
              <CodeBlock language="conjure" showLineNumbers title="2 · Subscribe to all cards or one section">{SHOP_QUERY}</CodeBlock>
            </div>
            <div>
              <CodeBlock language="conjure" showLineNumbers title="3 · Buy by offer ID; watch wallet and bag">{BUY}</CodeBlock>
              <p>The caller passes only the offer ID. The command reads the price, currency, and quantity from that offer and rejects the whole purchase if stock or balance is insufficient.</p>
            </div>
          </div>
          <p>The browser replays this storefront as an illustration. The changed-card counter compares visible result rows; it does not count database operations.</p>
          </> : codeTopic === 'binding' ? (
            <div className={styles.codeGrid}>
              <div>
                <p>The selected tab stays in the UI. The same catalog query takes the selected section ID, or null for All. Wallet and bag subscriptions stay open.</p>
                <CodeBlock language="csharp" showLineNumbers title="UIKit · offers, wallet, and bag">{`var queries = db.QueryHost<IShopContextQueries>();

bindings.BindQueryRows(
    () => selectedTab.SectionId, // null for All
    queries.WatchShopCards,
    offersList, offerTemplate, row => row.Id);

bindings.BindQueryRows(
    () => walletId,
    queries.WatchShopWallet,
    walletPanel, currencyTemplate, row => row.CurrencyId);

bindings.BindQueryRows(
    () => db.ShopInventories.WatchShopInventory(),
    bagList, bagTemplate, row => row.Id);`}</CodeBlock>
              </div>
              <div>
                <p>The featured chest is a separate card shown on All and Featured. Both halves use the same typed query with different slot arguments. There is no priority loop in the screen.</p>
                <CodeBlock language="csharp" showLineNumbers title="UIKit · bind one result per payment slot">{`var queries = db.QueryHost<IShopContextQueries>();

bindings.BindQueryTemplateSingle(
    () => queries.WatchPaymentButton(chestOfferId, promoSlot),
    promoButton);

bindings.BindQueryTemplateSingle(
    () => queries.WatchPaymentButton(chestOfferId, premiumSlot),
    premiumButton);`}</CodeBlock>
              </div>
            </div>
          ) : (
            <>
              <p>Source tables keep offers, stock and balances separate. Configuration sets prices and payment priorities. A verified ad proof belongs to a wallet and a payment option.</p>
              <div className={`${styles.codeGrid} ${styles.dataGrid}`}>
                <div>
                  <CodeBlock language="conjure" showLineNumbers title="Schema · catalog, stock, balances, and inventory">{TABLES}</CodeBlock>
                </div>
                <div>
                  <CodeBlock language="conjure" showLineNumbers title="Schema · payment options and ad proofs">{PAYMENT_TABLES}</CodeBlock>
                  <CodeBlock language="json" showLineNumbers title="Catalog · currencies and offer prices">{CURRENCY_CONFIG}</CodeBlock>
                  <CodeBlock language="json" showLineNumbers title="Featured chest · payment slots and priorities">{PAYMENT_CONFIG}</CodeBlock>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      <footer className={styles.footer}>Browser simulation · Shared stock and a multi-currency wallet</footer>
    </div>
  );
}
