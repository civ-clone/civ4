"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Projects_1 = require("../../Projects");
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Buildings_1 = require("../../../buildings/Buildings");
const Lost_2 = require("@civ-clone/core-spaceship/Rules/Lost");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const ProjectRegistry_1 = require("../../ProjectRegistry");
const ship_1 = require("../../lib/ship");
/** A ship in flight is lost with its player's capital. One that hasn't left isn't, and another can be begun. */
const getRules = (game) => [
    new Lost_1.default('civ4-projects:city/lost/ship', 
    // Asked before they're given another: one who has no capital now has just lost it.
    new Criterion_1.default((city, player) => (0, capitalChanged_1.capitalOf)(player, Buildings_1.Palace, game.cityImprovements) === null), new Effect_1.default((city, player) => {
        const spaceship = game.spaceships.getActiveByPlayer(player);
        if (spaceship !== null && spaceship.launched() !== false) {
            spaceship.lose();
        }
    })),
    new Lost_2.default('civ4-projects:spaceship/lost/begin-again', new Criterion_1.default((spaceship) => game
        .extension(ProjectRegistry_1.projectsDone)
        .count(Projects_1.ApolloProgramme, spaceship.player()) > 0 &&
        game.cities
            .getByPlayer(spaceship.player())
            .some((city) => !city.destroyed())), new Effect_1.default((spaceship) => {
        (0, ship_1.shipFor)(spaceship.player(), game);
    })),
    // Whoever had no city left to begin it in, and has one again.
    new Created_1.default('civ4-projects:city/created/begin-again', new Criterion_1.default((city) => game.extension(ProjectRegistry_1.projectsDone).count(Projects_1.ApolloProgramme, city.player()) > 0), new Effect_1.default((city) => {
        (0, ship_1.shipFor)(city.player(), game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map