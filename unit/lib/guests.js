"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayVisit = exports.isWelcome = exports.isGuest = exports.isUnseen = void 0;
const Types_1 = require("../Types");
const enemies_1 = require("../../diplomacy/lib/enemies");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const territory_1 = require("./territory");
const unitTable_1 = require("../unitTable");
/** Whether `unit` is somebody who never fights, on land: a Missionary, say. Nobody minds them in their city. */
const isPeaceable = (unit) => {
    var _a, _b, _c;
    return unit instanceof Types_1.Land &&
        !(unit instanceof Types_1.Air) &&
        ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0) === 0 &&
        ((_c = (0, unitTable_1.unitEntry)(unit)) === null || _c === void 0 ? void 0 : _c.invisible) !== true;
};
/** Whether `unit` is a spy, whom nobody sees: they go where they like, and are in nobody's way. */
const isUnseen = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.invisible) === true; };
exports.isUnseen = isUnseen;
/** Whether somebody else has a city on `tile`, or units that `unit`'s player can see: of any they can't, this would be telling. */
const isTaken = (unit, tile, { cities, rules, units }) => {
    var _a, _b;
    return ((_b = (_a = cities.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : unit.player()) !== unit.player() ||
        units
            .getByTile(tile)
            .some((other) => !other.destroyed() &&
            other.player() !== unit.player() &&
            (0, seen_1.isSeenBy)(other, unit.player(), rules));
};
/** Whether `unit` is staying in somebody else's city, or is a spy who isn't in one of their own: it's in nobody's way there, and holds it for nobody. */
const isGuest = (unit, { cities }) => {
    const city = cities.getByTile(unit.tile());
    return ((city === null || city === void 0 ? void 0 : city.player()) !== unit.player() &&
        ((0, exports.isUnseen)(unit) || (city !== null && isPeaceable(unit))));
};
exports.isGuest = isGuest;
/** Whether whoever has the city `unit` is a guest in has opened their borders to it, at peace. */
const isWelcome = (unit, game) => (0, exports.mayVisit)(unit, unit.tile(), game);
exports.isWelcome = isWelcome;
/** Whether `unit` may go into the city on `to`, which is somebody else's: one they've opened their borders to, at peace. A spy may go in among anybody, on land. */
const mayVisit = (unit, to, game) => {
    const city = game.cities.getByTile(to);
    if ((0, exports.isUnseen)(unit)) {
        return (to.isLand() && (city === null || city === void 0 ? void 0 : city.player()) !== unit.player() && isTaken(unit, to, game));
    }
    return (city !== null &&
        city.player() !== unit.player() &&
        isPeaceable(unit) &&
        !(0, enemies_1.areEnemies)(unit.player(), city.player(), game) &&
        (0, territory_1.landPartnerOn)(unit, to, game) === null);
};
exports.mayVisit = mayVisit;
//# sourceMappingURL=guests.js.map