// Season Pass refund design. SchemaDSL excerpts adapted from the commerce RFC §15.3.
// The browser scenario does not execute this proposed DSL.
export const TRACKING = `table Player(partition: root, principal: true, type_id: 1) {
    Id: long @id
    Gems: long @range(0..1000000000) @currency @debt
    // Other player fields omitted.
}

table TierClaim(type_id: 8, ids: allocated, origin: tracked) {
    Id: long @id
    Owner: long @relation(references: Player.Id, on_delete: cascade)
    Season: long
    Tier: long
}`;

export const CLAIM_TIER = `command ClaimPremiumTier(season: long, tier: long) {
    require Entitlement pass (
        pass.Kind == Reward.SeasonPass && pass.Key == @season
    ) else NoPass
    require PurchaseLine l (
        l.Purchase == pass.Purchase
        && l.Kind == LineKind.Deferred && l.Reward == @tier
    ) else NoTier
    require PassTier t (
        t.Season == @season && t.Tier == @tier
    ) else NoTier
    require me.PassXp >= t.Xp else NotEnoughXp
    require !exists(
        from TierClaim c
        | filter c.Owner == me.Id
              && c.Season == @season && c.Tier == @tier
    ) else AlreadyClaimed

    update me { Gems += t.Gems }
    insert Item { Owner = me.Id, Kind = t.ItemKind, Power = 5 }
    insert TierClaim { Owner = me.Id, Season = @season, Tier = @tier }
    update me { Gold += t.FreeGold } (cause: none)
}`;

export const REFUND_POLICY = `command PassRefund(purchase: long, revocation: long)
    (on: Store.Revoked) {
    from Item i
    | filter takeable(i, @revocation)
    | delete i

    from TierClaim c
    | filter takeable(c, @revocation)
    | delete c

    from Item i
    | filter origin(i, @purchase)
    | each { freeze i }
}`;
