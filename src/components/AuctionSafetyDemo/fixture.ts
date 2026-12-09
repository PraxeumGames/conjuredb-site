// Captured from the distributed compiler planner on the ProbePack Auction schema.
// The rejected variant adds only the direct seller credit to Auction.Buy.
export const buy = `command Buy(house: long, lot: long, bid: long, hero: long, power: int) -> int {
    require !me.Banned else Banned
    require @bid > 0 else InvalidAmount
    require me.Gold >= @bid else NotEnoughGold
    require Lot l (l.House == @house && l.Id == @lot) else NoLot
    require !l.Sold && !l.Closed else NotForSale
    require l.Seller != me.Id else OwnLot
    require @bid >= l.Price else BidTooLow
    require l.Hero == @hero && l.Power == @power else WrongLot
    update l { Sold = true, SoldFor = @bid, Buyer = me.Id, Closed = true }
    update me { Gold -= @bid }
    insert Hero { Id = @hero, Owner = me.Id, Power = @power }
    return 1
}`;
export const collect = `command CollectProceeds(house: long, lot: long, amount: long) -> long {
    require !me.Banned else Banned
    require @amount > 0 else InvalidAmount
    require Lot l (l.House == @house && l.Id == @lot) else NoLot
    require l.Seller == me.Id else NotSeller
    require l.Sold && !l.Collected else NothingToCollect
    require l.SoldFor == @amount else WrongAmount
    update l { Collected = true }
    update me { Gold += @amount }
    return 1
}`;
export const rejectedBuy = `command Buy(house: long, lot: long, bid: long, hero: long, power: int) -> int {
    require !me.Banned else Banned
    require @bid > 0 else InvalidAmount
    require me.Gold >= @bid else NotEnoughGold
    require Lot l (l.House == @house && l.Id == @lot) else NoLot
    require !l.Sold && !l.Closed else NotForSale
    require l.Seller != me.Id else OwnLot
    require @bid >= l.Price else BidTooLow
    require l.Hero == @hero && l.Power == @power else WrongLot
    update l { Sold = true, SoldFor = @bid, Buyer = me.Id, Closed = true }
    update me { Gold -= @bid }
    insert Hero { Id = @hero, Owner = me.Id, Power = @power }
    from Player s | filter s.Id == l.Seller | update s { Gold += @bid }
    return 1
}`;
export const diagnostic = "DP1203: Command 'Buy' statement #12 can fail after the decision (its value may overflow or leave the declared range) at Player[value of row 0:4], whose capacity home cannot reserve; make Player[value of row 0:4] the decision site, lift the constraint, or credit an uncapped mailbox and claim it by a separate command";
export const rejectedLine = 13;
