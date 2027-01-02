"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.construct = exports.buildingsFor = exports.buildable = void 0;
const buildingTable_1 = require("../../buildings/buildingTable");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const buildRulesFor_1 = require("@civ-clone/core-city-build/lib/buildRulesFor");
const unitTable_1 = require("../../unit/unitTable");
/** Whether `city` could build it, were it to be had for anything but a great person. */
const mayStand = (city, { building }, { rules }) => (0, buildRulesFor_1.buildRulesFor)(rules.get(Build_1.default), building)
    .filter((rule) => rule.validate(city, building))
    .every((rule) => rule.process(city, building).validate());
/** What `unit` could put up in `city`, which is its player's, were it there. */
const buildable = (unit, city, game) => {
    var _a, _b;
    return Object.keys((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.buildings) !== null && _b !== void 0 ? _b : {})
        .map(buildingTable_1.buildingCalled)
        .filter((known) => mayStand(city, known, game))
        .map(({ building }) => building);
};
exports.buildable = buildable;
/** What `unit` could put up in the city it's in, if that's its player's. */
const buildingsFor = (unit, game) => {
    const city = game.cities.getByTile(unit.tile());
    return city === null || city.destroyed() || city.player() !== unit.player()
        ? []
        : (0, exports.buildable)(unit, city, game);
};
exports.buildingsFor = buildingsFor;
/** `unit` puts up `building`, and is used up by it. */
const construct = (unit, building, game) => {
    const city = game.cities.getByTile(unit.tile());
    if (unit.destroyed() ||
        city === null ||
        !(0, exports.buildingsFor)(unit, game).includes(building)) {
        return false;
    }
    unit.destroy();
    new building(city, game.rules);
    game.engine.emit('great-people:constructed', unit.player(), city, building);
    return true;
};
exports.construct = construct;
//# sourceMappingURL=construct.js.map