"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isEnemyLand = exports.landPartnerOn = exports.partnerOn = exports.peacefulHolder = exports.goesAnywhere = exports.hidesNationality = void 0;
const mayEnterLand_1 = require("@civ-clone/base-diplomacy/lib/mayEnterLand");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const enemies_1 = require("../../diplomacy/lib/enemies");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const unitTable_1 = require("../unitTable");
/** Whether nobody can tell whose `unit` is, so that nothing it does, or that's done to it, is war. */
const hidesNationality = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.hiddenNationality) === true; };
exports.hidesNationality = hidesNationality;
/** Whether `unit` goes where it likes: spies, and ships that are let by. */
const goesAnywhere = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (entry === null || entry === void 0 ? void 0 : entry.rivalTerritory) === true || (entry === null || entry === void 0 ? void 0 : entry.invisible) === true;
};
exports.goesAnywhere = goesAnywhere;
/** Whose land `tile` is, if `unit`'s player is at peace with them and they'd know it was there. To damage it is to declare war. */
const peacefulHolder = (unit, tile, { interactions }) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder === null ||
        holder === unit.player() ||
        (0, exports.hidesNationality)(unit) ||
        !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry: interactions }, unit.player(), holder, treatyLevel_1.TreatyLevel.Peace)
        ? null
        : holder;
};
exports.peacefulHolder = peacefulHolder;
/** The same, but nobody for those who go where they like: to go there, unless it's let in, is to declare war. */
const partnerOn = (unit, tile, game) => (0, exports.goesAnywhere)(unit) ? null : (0, exports.peacefulHolder)(unit, tile, game);
exports.partnerOn = partnerOn;
/** The same again, but nobody where they've let `unit` in. */
const landPartnerOn = (unit, tile, game) => {
    const partner = (0, exports.partnerOn)(unit, tile, game);
    return partner !== null &&
        (0, mayEnterLand_1.default)({ ruleRegistry: game.rules }, unit, tile, partner)
        ? null
        : partner;
};
exports.landPartnerOn = landPartnerOn;
/** Whether `tile` is the land of somebody `player` is at war with. */
const isEnemyLand = (tile, player, { interactions }) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder !== null && (0, enemies_1.areEnemies)(player, holder, { interactions });
};
exports.isEnemyLand = isEnemyLand;
//# sourceMappingURL=territory.js.map