"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const corporations_1 = require("../../lib/corporations");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const corporationTable_1 = require("../../corporationTable");
const buildings_1 = require("../../../buildings/lib/buildings");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/** What corporations bring a city: what their branches make of its resources, and what they're paid where they're run from. */
const getRules = (game) => [
    new Yield_1.default('civ4-corporations:city/yield/branches', new Effect_1.default((city) => (0, corporations_1.corporationsIn)(city, game)
        .filter((corporation) => (0, corporations_1.isActiveIn)(city, corporation, game))
        .flatMap((corporation) => (0, yieldTypes_1.yieldsOf)((0, corporations_1.madeIn)(city, corporation, game), corporation.key)))),
    new Yield_1.default('civ4-corporations:city/yield/headquarters', new Effect_1.default((city) => (0, buildings_1.workingIn)(city, game).flatMap(({ building, entry }) => {
        if (entry.globalCorporationCommerce === undefined) {
            return [];
        }
        const corporation = (0, corporationTable_1.corporationCalled)(entry.globalCorporationCommerce), branches = (0, corporations_1.branchesOf)(corporation, game);
        return (0, yieldTypes_1.yieldsOf)(Object.fromEntries(Object.entries(corporation.headquarterCommerces).map(([kind, amount]) => [kind, amount * branches])), building.name);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map