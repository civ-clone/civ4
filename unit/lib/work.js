"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workRateOf = exports.mayClear = exports.jobWork = void 0;
const territory_1 = require("./territory");
const civics_1 = require("../../civics/lib/civics");
const buildings_1 = require("../../buildings/lib/buildings");
const advanceTable_1 = require("../../science/advanceTable");
const canHave_1 = require("../../improvements/lib/canHave");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const terrainTable_1 = require("../../world/terrainTable");
const unitTable_1 = require("../unitTable");
/** All there is to do to have `build` done on `tile`: clearing what it takes the place of too. */
const jobWork = (build, tile, game) => {
    var _a, _b, _c, _d, _e, _f, _g;
    const growing = (_a = (0, canHave_1.growingOn)(game, tile)) === null || _a === void 0 ? void 0 : _a.key;
    return Math.floor(((((_b = build.time) !== null && _b !== void 0 ? _b : 0) +
        ((_e = (_d = (_c = build.featureStructs) === null || _c === void 0 ? void 0 : _c.find(({ featureType }) => featureType === growing)) === null || _d === void 0 ? void 0 : _d.time) !== null && _e !== void 0 ? _e : 0)) *
        (100 + ((_g = (_f = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _f === void 0 ? void 0 : _f.buildModifier) !== null && _g !== void 0 ? _g : 0))) /
        100);
};
exports.jobWork = jobWork;
/** Whether `unit` may clear `feature` from `tile`: it's there, and isn't somebody's that we're at peace with. */
const mayClear = (unit, tile, feature, game) => game.terrainFeatures
    .getByTerrain(tile.terrain())
    .some((growing) => { var _a; return ((_a = (0, terrainTable_1.featureEntry)(growing)) === null || _a === void 0 ? void 0 : _a.key) === feature; }) &&
    (0, territory_1.peacefulHolder)(unit, tile, game) === null;
exports.mayClear = mayClear;
const quickening = advanceTable_1.advanceTable.filter(({ entry }) => entry.workerSpeedModifier !== undefined);
/** How much of a job `unit` does in a turn. */
const workRateOf = (unit, game) => {
    var _a, _b, _c;
    const player = unit.player(), research = game.playerResearch.getByPlayer(player), percent = (rate, more) => Math.floor((rate * (100 + more)) / 100), rate = percent((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.workRate) !== null && _b !== void 0 ? _b : 0, quickening
        .filter(({ advance }) => research.completed(advance))
        .reduce((total, { entry }) => total + entry.workerSpeedModifier, 0) +
        (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.workerSpeedModifier) !== null && _a !== void 0 ? _a : 0); }, 0) +
        (0, civics_1.civicTotal)(player, ({ workerSpeedModifier }) => workerSpeedModifier, game));
    return (0, isHuman_1.default)(player, game.clients) || (0, isBarbarian_1.default)(player)
        ? rate
        : percent(rate, (_c = (0, level_1.levelNumbers)(game.difficulty).aiWorkRateModifier) !== null && _c !== void 0 ? _c : 0);
};
exports.workRateOf = workRateOf;
//# sourceMappingURL=work.js.map