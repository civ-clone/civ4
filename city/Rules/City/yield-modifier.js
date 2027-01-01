"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const modifiers_1 = require("../../lib/modifiers");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Yields_1 = require("../../Yields");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const inDisorder_1 = require("../../lib/inDisorder");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const yieldTypes_1 = require("../../lib/yieldTypes");
const commerceKinds = ['gold', 'research', 'culture', 'espionage'];
/** What a city's buildings add to what it makes: to its production, and to each thing its commerce has been shared out to. */
const getRules = (game) => [
    new YieldModifier_1.default('civ4-city:city/yield-modifier/production', new Effect_1.default((city, yields, base) => {
        var _a, _b, _c;
        return (0, modifiers_1.sharesOf)((0, reduceYields_1.reduceYield)(base, Yields_1.Production), (0, modifiers_1.productionModifiers)(city, ((_c = (_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item()) !== null && _c !== void 0 ? _c : null), game))
            .filter(([, amount]) => amount !== 0)
            .map(([source, amount]) => new Yields_1.Production(amount, source));
    })),
    // All of its commerce, before it is.
    new YieldModifier_1.default('civ4-city:city/yield-modifier/trade', new Priorities_1.High(), new Effect_1.default((city, yields) => (0, modifiers_1.sharesOf)((0, reduceYields_1.reduceYield)(yields, Yields_1.Trade), (0, modifiers_1.tradeModifiers)(city, game))
        .filter(([, amount]) => amount !== 0)
        .map(([source, amount]) => new Yields_1.Trade(amount, source)))),
    // After the commerce is shared out, and to a hundredth, as that is.
    new YieldModifier_1.default('civ4-city:city/yield-modifier/commerce', new Priorities_1.Low(), new Effect_1.default((city, yields) => commerceKinds.flatMap((kind) => (0, modifiers_1.sharesOf)(Math.round((0, reduceYields_1.reduceYield)(yields, yieldTypes_1.yieldTypes[kind]) * 100), (0, modifiers_1.commerceModifiers)(city, kind, game))
        .filter(([, hundredths]) => hundredths !== 0)
        .map(([source, hundredths]) => new yieldTypes_1.yieldTypes[kind](hundredths / 100, source))))),
    // Last of all: a city in disorder makes nothing of them, whatever they're from.
    new YieldModifier_1.default('civ4-city:city/yield-modifier/disorder', new Priority_1.default(5000), new Effect_1.default((city, yields) => (0, inDisorder_1.inDisorder)(city, yields, game)
        ? commerceKinds
            .map((kind) => new yieldTypes_1.yieldTypes[kind](-(0, reduceYields_1.reduceYield)(yields, yieldTypes_1.yieldTypes[kind]), 'disorder'))
            .filter((each) => each.value() !== 0)
        : [])),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map