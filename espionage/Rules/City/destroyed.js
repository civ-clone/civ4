"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CitySabotage_1 = require("../../CitySabotage");
/** What was done to a city that's gone, or somebody else's now, is over. */
const getRules = (game) => {
    const recover = (city) => {
        const registry = game.extension(CitySabotage_1.sabotages), sabotage = registry.getByCity(city);
        if (sabotage !== null) {
            registry.unregister(sabotage);
        }
    };
    return [
        new Captured_1.default('civ4-espionage:city/captured/sabotage', new Effect_1.default(recover)),
        new Destroyed_1.default('civ4-espionage:city/destroyed/sabotage', new Effect_1.default(recover)),
        new Transferred_1.default('civ4-espionage:city/transferred/sabotage', new Effect_1.default(recover)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map