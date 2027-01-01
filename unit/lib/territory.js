"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isEnemyLand = exports.partnerOn = exports.hidesNationality = void 0;
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const enemies_1 = require("../../diplomacy/lib/enemies");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const unitTable_1 = require("../unitTable");
/** Whether nobody can tell whose `unit` is, so that nothing it does, or that's done to it, is war. */
const hidesNationality = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.hiddenNationality) === true; };
exports.hidesNationality = hidesNationality;
/** Whether `unit` goes where it likes: spies, and ships that are let by or that nobody knows. */
const goesAnywhere = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return ((0, exports.hidesNationality)(unit) ||
        (entry === null || entry === void 0 ? void 0 : entry.rivalTerritory) === true ||
        (entry === null || entry === void 0 ? void 0 : entry.invisible) === true);
};
/** Whose land `tile` is, if `unit`'s player is at peace with them: to go there, unless it's let in, is to declare war. */
const partnerOn = (unit, tile, { interactions }) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder === null ||
        holder === unit.player() ||
        goesAnywhere(unit) ||
        !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry: interactions }, unit.player(), holder, treatyLevel_1.TreatyLevel.Peace)
        ? null
        : holder;
};
exports.partnerOn = partnerOn;
/** Whether `tile` is the land of somebody `player` is at war with. */
const isEnemyLand = (tile, player, { interactions }) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder !== null && (0, enemies_1.areEnemies)(player, holder, { interactions });
};
exports.isEnemyLand = isEnemyLand;
//# sourceMappingURL=territory.js.map