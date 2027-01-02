"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ship_1 = require("../../lib/ship");
const ChanceOfSuccess_1 = require("@civ-clone/core-spaceship/Rules/ChanceOfSuccess");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FlightTime_1 = require("@civ-clone/core-spaceship/Rules/FlightTime");
const FlightTurns_1 = require("@civ-clone/core-spaceship/Rules/FlightTurns");
const Launch_1 = require("@civ-clone/core-spaceship/Rules/Launch");
const Launchable_1 = require("@civ-clone/core-spaceship/Rules/Launchable");
const calendar_1 = require("../../../game-year/lib/calendar");
/** When a ship can go, how long it takes, and how likely it is to arrive. */
const getRules = ({ engine, turn, }) => [
    new Launchable_1.default('civ4-projects:spaceship/launchable', new Effect_1.default((spaceship) => (0, ship_1.canFly)(spaceship))),
    // Told with the year it's due in, as Civilization II's is, and how many turns that is.
    new Launch_1.default('civ4-projects:spaceship/launch/tell', new Effect_1.default((spaceship) => {
        const turns = (0, ship_1.flightTurns)(spaceship);
        engine.emit('player:spaceship:launched', spaceship.player(), (0, calendar_1.yearOf)(turn.value() + turns), turns);
    })),
    new ChanceOfSuccess_1.default('civ4-projects:spaceship/chance-of-success', new Effect_1.default((spaceship) => (0, ship_1.chanceOf)(spaceship) / 100)),
    new FlightTurns_1.default('civ4-projects:spaceship/flight-turns', 
    // The end of the turn it leaves in is the first of them.
    new Effect_1.default((spaceship) => (0, ship_1.flightTurns)(spaceship) - 1)),
    // The same, in years from when it left, or would if it left now.
    new FlightTime_1.default('civ4-projects:spaceship/flight-time', new Effect_1.default((spaceship) => {
        const launched = spaceship.launched(), from = launched === false ? turn.value() : launched;
        return (0, calendar_1.yearOf)(from + (0, ship_1.flightTurns)(spaceship)) - (0, calendar_1.yearOf)(from);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=flight.js.map