"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redraw = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Specialists_1 = require("../../city/Specialists");
const borders_1 = require("./borders");
const settle_1 = require("../../happiness/lib/settle");
/**
 * Works out everybody's borders again, and has anybody idle in a city that comes by land near enough to work find work on
 *  it, be it the city's own or another's of the same player: whoever lost theirs to somebody else's culture is idle until
 *  then. Everybody at work stays where they are. `founded` is a city that nobody works for yet, and `taken` one that has
 *  just changed hands, whose land is as new to those it has come to as any.
 */
const redraw = (game, { founded, taken } = {}) => {
    const pictureOf = (city, except = new Set()) => {
        const held = new Set((0, TileOwner_1.heldBy)(city)), near = city.tiles().filter((tile) => !except.has(tile));
        return {
            own: new Set(near.filter((tile) => held.has(tile))),
            ours: new Set(near.filter((tile) => (0, TileOwner_1.holderOf)(tile) === city.player())),
        };
    }, newcomers = new Set(taken === undefined ? [] : (0, TileOwner_1.heldBy)(taken)), before = game.cities
        .filter((city) => city !== founded && !city.destroyed())
        .map((city) => ({ city, was: pictureOf(city, newcomers) }));
    (0, borders_1.drawBorders)(game, founded);
    before
        .filter(({ city, was }) => {
        const now = pictureOf(city);
        return ([...now.own].some((tile) => !was.own.has(tile)) ||
            [...now.ours].some((tile) => !was.ours.has(tile)));
    })
        .forEach(({ city }) => {
        const idle = game.specialists
            .getByCity(city)
            .filter((specialist) => specialist instanceof Specialists_1.Citizen);
        if (idle.length > 0) {
            game.specialists.unregister(...idle);
            (0, settle_1.settle)(city, game);
        }
    });
};
exports.redraw = redraw;
exports.default = exports.redraw;
//# sourceMappingURL=redraw.js.map