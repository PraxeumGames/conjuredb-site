// Standalone storefront example for the generated Conjure schema.
export const TABLES = `table ShopItem(type_id: 1) {
    Id: int @id
    Name: string
}

table ShopOffer(type_id: 2) {
    Id: int @id
    ItemId: int
    SectionId: int
    WalletId: int
    CurrencyId: int
    Quantity: int
    Price: int
}

table ShopStock(type_id: 3) {
    Id: int @id
    Available: int
}

table ShopBalance(type_id: 4) {
    Id: int @id
    WalletId: int
    CurrencyId: int
    Amount: int
    @@index(fields: [WalletId, CurrencyId], name: "ByWalletCurrency", kind: unique)
}

table ShopCurrency(type_id: 6) {
    Id: int @id
    Name: string
    IconKey: string
}

table ShopInventory(type_id: 5) {
    Id: int @id
    Quantity: int
}`;

export const SHOP_FACTS = `materialized view ShopCard {
    Id: int
    SectionId: int
    Name: string
    Quantity: int
    Price: int
    Available: int
    CurrencyId: int
    CurrencyName: string
    CurrencyIcon: string
    CanBuy: bool
    @@identity(fields: [Id])
} = from ShopOffer o
    | join ShopItem item (item.Id == o.ItemId)
    | join ShopStock stock (stock.Id == o.ItemId)
    | join ShopCurrency c (c.Id == o.CurrencyId)
    | join ShopBalance b (
        b.WalletId == o.WalletId && b.CurrencyId == o.CurrencyId
    )
    | select {
        Id = o.Id, SectionId = o.SectionId, Name = item.Name,
        Quantity = o.Quantity, Price = o.Price,
        Available = stock.Available, CurrencyId = c.Id,
        CurrencyName = c.Name, CurrencyIcon = c.IconKey,
        CanBuy = stock.Available >= o.Quantity && b.Amount >= o.Price
    }`;

export const SHOP_QUERY = `reactive query WatchShopCards(sectionId: int?) -> ShopCard[] {
    from ShopCard card
    | filter @sectionId == null || card.SectionId == @sectionId
}`;

export const BUY = `command BuyOffer(offerId: int) -> int {
    require ShopOffer offer (offer.Id == @offerId) else NoOffer
    require ShopStock stock (stock.Id == offer.ItemId) else NoStock
    require ShopBalance balance (
        balance.WalletId == offer.WalletId
        && balance.CurrencyId == offer.CurrencyId
    ) else NoBalance
    require ShopInventory item (item.Id == offer.ItemId) else NoItemSlot
    require stock.Available >= offer.Quantity else OutOfStock
    require balance.Amount >= offer.Price else NotEnoughCurrency
    update stock { Available -= offer.Quantity }
    update balance { Amount -= offer.Price }
    update item { Quantity += offer.Quantity }
    return offer.Quantity
}

reactive query WatchShopInventory() -> ShopInventory[] {
    from ShopInventory item
}


materialized view ShopWalletEntries {
    Id: int
    WalletId: int
    CurrencyId: int
    Name: string
    IconKey: string
    Amount: int
    @@identity(fields: [Id])
} = from ShopBalance b
    | join ShopCurrency c (c.Id == b.CurrencyId)
    | select {
        Id = b.Id, WalletId = b.WalletId, CurrencyId = c.Id,
        Name = c.Name, IconKey = c.IconKey, Amount = b.Amount
    }

reactive query WatchShopWallet(walletId: int) -> ShopWalletEntries[] {
    from ShopWalletEntries b | filter b.WalletId == @walletId
}`;
