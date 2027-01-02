"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const known_1 = require("../../lib/known");
const spies_1 = require("../../lib/spies");
const CitySabotage_1 = require("../../CitySabotage");
const settle_1 = require("../../../happiness/lib/settle");
const points_1 = require("../../lib/points");
/** Once a player's cities have made what they do. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-espionage:player/turn-start/gather', new Priorities_1.Low(), new Effect_1.default((player) => (0, points_1.gatherAll)(player, game))),
    new TurnStart_1.default('civ4-espionage:player/turn-start/spies', new Priorities_1.Low(), new Effect_1.default((player) => [...game.units.getByPlayer(player)]
        .filter(spies_1.isSpy)
        .forEach((spy) => (0, spies_1.lieLow)(spy, game)))),
    new TurnStart_1.default('civ4-espionage:player/turn-start/sight', new Priorities_1.Low(), new Effect_1.default((player) => {
        const seen = game.playerWorlds.getByPlayer(player);
        (0, known_1.citiesInSight)(player, game).forEach((city) => seen.register(city.tile(), ...city.tile().getNeighbours()));
    })),
    // Once they've suffered this turn's share of it.
    new TurnStart_1.default('civ4-espionage:player/turn-start/recover', new Priorities_1.Low(), new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
        const registry = game.extension(CitySabotage_1.sabotages), sabotage = registry.getByCity(city);
        if (sabotage === null) {
            return;
        }
        sabotage.pass();
        if (sabotage.isOver()) {
            registry.unregister(sabotage);
        }
        (0, settle_1.settle)(city, game);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map