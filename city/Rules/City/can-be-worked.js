"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CanBeWorked_1 = require("@civ-clone/core-city/Rules/CanBeWorked");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const advanceTable_1 = require("../../../science/advanceTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const fishing = advanceTable_1.advanceTable.filter(({ entry }) => entry.waterWork);
/** Besides what's so in any game. */
const getRules = ({ playerResearch, }) => [
    new CanBeWorked_1.default('civ4-city:city/can-be-worked/water', new Criterion_1.default((tile) => tile.isWater()), new Effect_1.default((tile, city) => fishing.some(({ advance }) => playerResearch.getByPlayer(city.player()).completed(advance)))),
    // Peaks and frozen seas among them.
    new CanBeWorked_1.default('civ4-city:city/can-be-worked/makes-something', new Effect_1.default((tile, city) => city.tileYields(tile).some((tileYield) => tileYield.value() > 0))),
    new CanBeWorked_1.default('civ4-city:city/can-be-worked/not-held-by-another', new Effect_1.default((tile, city) => [null, city.player()].includes((0, TileOwner_1.holderOf)(tile)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=can-be-worked.js.map