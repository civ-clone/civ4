"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.countOf = exports.workingFor = exports.workingIn = exports.buildingsIn = exports.isObsolete = exports.versionFor = void 0;
const buildingTable_1 = require("../buildingTable");
const advanceTable_1 = require("../../science/advanceTable");
const civilizationTable_1 = require("../../civilizations/civilizationTable");
/** The version of a class of building that `player`'s civilization builds, or nothing if it has none. */
const versionFor = (player, kind) => {
    var _a, _b, _c;
    const civilization = (0, civilizationTable_1.civilizationOf)(player);
    return ((_a = civilization === null || civilization === void 0 ? void 0 : civilization.noBuildings) === null || _a === void 0 ? void 0 : _a.includes(kind.key))
        ? null
        : (0, buildingTable_1.buildingCalled)((_c = (_b = civilization === null || civilization === void 0 ? void 0 : civilization.buildings) === null || _b === void 0 ? void 0 : _b[kind.key]) !== null && _c !== void 0 ? _c : kind.defaultBuilding);
};
exports.versionFor = versionFor;
/** Whether `player` has learnt what ends `entry`'s use. */
const isObsolete = ({ obsoleteTech }, player, { playerResearch }) => obsoleteTech !== undefined &&
    playerResearch.getByPlayer(player).completed((0, advanceTable_1.advanceOf)(obsoleteTech));
exports.isObsolete = isObsolete;
/** What stands in `city`, whether or not it's still any use. */
const buildingsIn = (city, { cityImprovements }) => cityImprovements
    .getByCity(city)
    .map((building) => (0, buildingTable_1.knownBuilding)(building))
    .filter((known) => known !== null);
exports.buildingsIn = buildingsIn;
/** What in `city` still does what it's for. */
const workingIn = (city, game) => (0, exports.buildingsIn)(city, game).filter(({ entry }) => !(0, exports.isObsolete)(entry, city.player(), game));
exports.workingIn = workingIn;
/** The same of everything `player` has, wherever it stands. */
const workingFor = (player, game) => game.cities.getByPlayer(player).flatMap((city) => (0, exports.workingIn)(city, game));
exports.workingFor = workingFor;
/** How many of a class of building `player` has, working or not. */
const countOf = (player, key, { cities, cityImprovements }) => cities
    .getByPlayer(player)
    .filter((city) => (0, exports.buildingsIn)(city, { cityImprovements }).some(({ kind }) => kind.key === key)).length;
exports.countOf = countOf;
//# sourceMappingURL=buildings.js.map