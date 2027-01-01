"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const RandomWorldGenerator_1 = require("@civ-clone/base-random-world/RandomWorldGenerator");
const WorldChoices_1 = require("@civ-clone/core-world-generator/Rules/WorldChoices");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PickGenerator_1 = require("@civ-clone/core-world-generator/Rules/PickGenerator");
const RandomWorld_1 = require("../../RandomWorld");
const worldChoices_1 = require("@civ-clone/base-random-world/worldChoices");
/**
 * The game's random world, whatever generators are registered (an add-on or a scenario with one of its own has a `High` rule,
 *  and a `WorldChoices` one with it), and what a new game may choose about it: how much land and how it
 *  lies, climate, temperature and age. Any not chosen is rolled for.
 */
const getRules = ({ engine, rng, rules, }) => {
    // `startWorld` makes the generator from its class, a size and options of its own, so this one brings the game's.
    class GameRandomWorldGenerator extends RandomWorldGenerator_1.default {
        constructor(height, width, options = {}) {
            super(height, width, { ...(0, RandomWorldGenerator_1.settingsOf)(engine), ...options }, RandomWorld_1.default, rules, rng);
        }
    }
    return [
        new PickGenerator_1.default('civ4-world:world-generator/pick-generator', new Effect_1.default(() => GameRandomWorldGenerator)),
        new WorldChoices_1.default('civ4-world:world-generator/world-choices', new Effect_1.default(() => (0, worldChoices_1.worldChoices)())),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pick-generator.js.map