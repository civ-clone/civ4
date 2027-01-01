"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const YieldModifier_1 = require("@civ-clone/core-world/Rules/YieldModifier");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const traits_1 = require("../../lib/traits");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/** How much more there is of something where there's enough of it, for a leader with an eye for it. */
const EXTRA_YIELD = 1;
const addExtra = (player, yields) => (0, traits_1.traitsOf)(player).forEach(({ extraYieldThresholds, key }) => Object.entries(extraYieldThresholds !== null && extraYieldThresholds !== void 0 ? extraYieldThresholds : {})
    .filter(([kind, enough]) => (0, reduceYields_1.reduceYield)(yields, yieldTypes_1.yieldTypes[kind]) >=
    enough &&
    // Once for the land, and not again for a city there.
    !yields.some((each) => each instanceof yieldTypes_1.yieldTypes[kind] &&
        each.values().some(([, provider]) => provider === key)))
    .forEach(([kind]) => yields.push(new yieldTypes_1.yieldTypes[kind](EXTRA_YIELD, key))));
/** What a Financial leader makes of a tile that's worth something already, by itself or with what its city's buildings add. */
const getRules = () => [
    new YieldModifier_1.default('civ4-civilizations:tile/yield-modifier/extra', new Priorities_1.Low(), new Effect_1.default((tile, player, yields) => {
        if (player !== null) {
            addExtra(player, yields);
        }
    })),
    new CityTileYield_1.default('civ4-civilizations:city/tile-yield/extra', new Priorities_1.Low(), new Effect_1.default((city, tile, yields) => addExtra(city.player(), yields))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=extra-yield.js.map