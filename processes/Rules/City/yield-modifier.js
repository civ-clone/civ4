"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../../city/Yields");
const modifiers_1 = require("../../../city/lib/modifiers");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const CityWorks_1 = require("../../../city/CityWorks");
const processTable_1 = require("../../processTable");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/**
 * What a city makes of its production instead of building, once what adds to its commerce has been counted: nothing adds
 *  to this. What it had over from before stays over.
 */
const getRules = (game) => [
    new YieldModifier_1.default('civ4-processes:city/yield-modifier', new Priority_1.default(4000), new Effect_1.default((city, yields, base) => {
        var _a, _b, _c, _d;
        const known = (0, processTable_1.knownProcess)((_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item());
        if (known === null) {
            return [];
        }
        const made = Math.floor((((0, reduceYields_1.reduceYield)(base, Yields_1.Production) -
            ((_d = (_c = game.extension(CityWorks_1.cityWorks).getByCity(city)) === null || _c === void 0 ? void 0 : _c.spare()) !== null && _d !== void 0 ? _d : 0)) *
            (0, modifiers_1.percentOf)((0, modifiers_1.productionModifiers)(city, null, game))) /
            100);
        return Object.entries(known.entry.productionToCommerceModifiers)
            .map(([kind, percent]) => new yieldTypes_1.yieldTypes[kind]((made * percent) / 100, known.process.name))
            .filter((each) => each.value() > 0);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map