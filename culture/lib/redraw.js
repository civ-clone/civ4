"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redraw = void 0;
const Specialists_1 = require("../../city/Specialists");
const borders_1 = require("./borders");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const putToWork_1 = require("./putToWork");
/**
 * Works out everybody's borders again, and has the people of any city that gains land, and has somebody idle, find work
 *  on it: whoever lost theirs to somebody else's culture is idle until then. `founded` is a city that nobody works for yet.
 */
const redraw = (game, founded) => {
    const before = game.cities
        .filter((city) => city !== founded && !city.destroyed())
        .map((city) => ({ city, held: new Set((0, TileOwner_1.heldBy)(city)) }));
    (0, borders_1.drawBorders)(game, founded);
    before
        .filter(({ city, held }) => {
        var _a;
        return game.specialists
            .getByCity(city)
            .some((specialist) => specialist instanceof Specialists_1.Citizen) &&
            ((_a = (0, TileOwner_1.heldBy)(city)) === null || _a === void 0 ? void 0 : _a.some((tile) => !held.has(tile)));
    })
        .forEach(({ city }) => (0, putToWork_1.putToWork)(city, game));
};
exports.redraw = redraw;
exports.default = exports.redraw;
//# sourceMappingURL=redraw.js.map