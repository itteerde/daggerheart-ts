import DhParty from "../../daggerheart/module/data/actor/party.mjs";

export interface GoldData {
    coins?: number;
    handfuls?: number;
    bags?: number;
    chests?: number;
}
export type DhPartyWithGold = DhParty & {
    gold: GoldData;
};

