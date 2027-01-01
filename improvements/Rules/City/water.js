"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const waterChanged_1 = require("../../lib/waterChanged");
/**
 * A city carries water to the farms about it, so they're worked out again when one is founded or is no more. And when it
 *  changes hands, as a farm carries water only for somebody who knows how.
 */
const getRules = (game) => [
    new Captured_1.default('civ4-improvements:city/captured/water', new Priorities_1.Low(), new Effect_1.default((city) => { var _a; return (0, waterChanged_1.waterChanged)(game, city.tile(), ...((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : [])); })),
    new Created_1.default('civ4-improvements:city/created/water', new Priorities_1.Low(), new Effect_1.default((city) => (0, waterChanged_1.waterChanged)(game, city.tile()))),
    new Destroyed_1.default('civ4-improvements:city/destroyed/water', new Priorities_1.Low(), new Effect_1.default((city) => (0, waterChanged_1.waterChanged)(game, city.tile()))),
    new Transferred_1.default('civ4-improvements:city/transferred/water', new Priorities_1.Low(), new Effect_1.default((city) => { var _a; return (0, waterChanged_1.waterChanged)(game, city.tile(), ...((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : [])); })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=water.js.map