"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.turnsLeft = exports.flightTurns = exports.chanceOf = exports.canFly = exports.countOf = exports.shipFor = void 0;
const projectTable_1 = require("../projectTable");
const PartsLayout_1 = require("@civ-clone/base-spaceship/lib/PartsLayout");
const Spaceship_1 = require("@civ-clone/core-spaceship/Spaceship");
/** The ship `player` is building or has in flight, begun if there is none. */
const shipFor = (player, game) => {
    const existing = game.spaceships.getActiveByPlayer(player);
    if (existing !== null) {
        return existing;
    }
    const spaceship = new Spaceship_1.default(player, new PartsLayout_1.default(projectTable_1.partTable.map(({ item, limit }) => [item, limit]), undefined, game.rules), game.rules, game.turn, game.year);
    game.spaceships.register(spaceship);
    return spaceship;
};
exports.shipFor = shipFor;
const countOf = (spaceship, PartType) => {
    var _a;
    return (_a = spaceship === null || spaceship === void 0 ? void 0 : spaceship.activeParts().filter((part) => part instanceof PartType).length) !== null && _a !== void 0 ? _a : 0;
};
exports.countOf = countOf;
const missing = (spaceship, { item, limit }) => Math.max(0, limit - (0, exports.countOf)(spaceship, item));
/** Whether the ship has as many of everything as it takes to leave. */
const canFly = (spaceship) => projectTable_1.partTable.every(({ item, least }) => (0, exports.countOf)(spaceship, item) >= least);
exports.canFly = canFly;
/** In percent, how likely the ship is to arrive: each casing it goes without makes it less so. */
const chanceOf = (spaceship) => (0, exports.canFly)(spaceship)
    ? Math.max(0, projectTable_1.partTable.reduce((chance, known) => { var _a; return chance - missing(spaceship, known) * ((_a = known.entry.successRate) !== null && _a !== void 0 ? _a : 0); }, 100))
    : 0;
exports.chanceOf = chanceOf;
/** How many turns the ship takes to arrive: longer with fewer engines and thrusters than it has room for. */
const flightTurns = (spaceship) => Math.floor((projectTable_1.FLIGHT_TURNS *
    projectTable_1.partTable.reduce((percent, known) => {
        var _a;
        return percent +
            Math.floor((missing(spaceship, known) *
                ((_a = known.entry.victoryDelayPercent) !== null && _a !== void 0 ? _a : 0)) /
                known.limit);
    }, 100)) /
    100);
exports.flightTurns = flightTurns;
/**
 * How many turns' ends a ship in flight has still to go, the one it left in among them and the one it's due at the last:
 *  1 at that. Nothing for one that isn't in flight.
 */
const turnsLeft = (spaceship, { turn }) => {
    const launched = spaceship.launched();
    return launched === false || spaceship.successful() !== null
        ? null
        : Math.max(1, launched + (0, exports.flightTurns)(spaceship) - turn.value());
};
exports.turnsLeft = turnsLeft;
//# sourceMappingURL=ship.js.map