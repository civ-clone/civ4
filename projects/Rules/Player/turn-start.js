"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Projects_1 = require("../../Projects");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const ProjectRegistry_1 = require("../../ProjectRegistry");
const shareAdvances_1 = require("../../lib/shareAdvances");
const ship_1 = require("../../lib/ship");
/**
 * Whoever has the Internet learns what those they've met since knew already; and whoever had no city left to begin another
 *  ship in, and has one again, begins it.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ4-projects:player/turn-start/share', new Effect_1.default(() => (0, shareAdvances_1.shareEverything)(game))),
    new TurnStart_1.default('civ4-projects:player/turn-start/begin-again', new Criterion_1.default((player) => game.extension(ProjectRegistry_1.projectsDone).count(Projects_1.ApolloProgramme, player) > 0 &&
        game.cities.getByPlayer(player).length > 0 &&
        // Nobody needs another once one has arrived.
        !game.spaceships
            .getBy('player', player)
            .some((spaceship) => spaceship.successful() === true)), new Effect_1.default((player) => {
        (0, ship_1.shipFor)(player, game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map