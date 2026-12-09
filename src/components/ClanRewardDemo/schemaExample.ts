// Narrow offline reward example checked with the distributed schema planner.
export const PINNED_VIEW = `materialized view ClanRewardBonus(
    freshness: pinned, max_rows: 1, pin_window: 2min
) {
    Clan: long
    GoldBonusPercent: int
} = from Clan c
    | select {
        Clan = c.Id,
        GoldBonusPercent = c.GoldBonusPercent
    }`;

export const BATTLE_COMMAND = `module Battles {
    command WinBattle() -> int {
        let bonus = from ClanRewardBonus b
            | filter b.Clan == me.ClanId
            | select b.GoldBonusPercent
            | single else NoClanBonus

        let reward = 50 + (50 * bonus) / 100
        update me { Gold += reward }
        return reward
    }
}`;

export const SOURCE_TABLES = `table Player(partition: root, principal: true, type_id: 1) {
    Id: long @id
    ClanId: long? @relation(references: Clan.Id, on_delete: set_null)
    Gold: long
}

table Clan(partition: root, type_id: 2) {
    Id: long @id
    GoldBonusPercent: int @public
}`;
