"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ship_1 = require("../../lib/ship");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
/** A ship that's due may never arrive: the fewer casings it left with, the likelier that is. */
const getRules = (game) => [
    new End_1.default('civ4-projects:turn/end/lost-on-arrival', new Priorities_1.High(), new Effect_1.default(() => game.spaceships
        .entries()
        .filter((spaceship) => (0, ship_1.turnsLeft)(spaceship, game) === 1)
        .filter((spaceship) => game.rng() * 100 >= (0, ship_1.chanceOf)(spaceship))
        .forEach((spaceship) => spaceship.lose()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=arrival.js.map