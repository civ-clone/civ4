"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startingUnits = exports.startingAdvances = void 0;
const advanceTable_1 = require("../../science/advanceTable");
const civilizationTable_1 = require("../../civilizations/civilizationTable");
const eras_1 = require("../../tables/eras");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const unitClasses_1 = require("../../tables/unitClasses");
const training_1 = require("../../unit/lib/training");
const [era] = eras_1.eras;
/** What `player` knows from the start: what their civilization does, and what the game's level gives everybody, or its computer players. */
const startingAdvances = (player, { clients, difficulty }) => {
    var _a, _b, _c, _d;
    const level = (0, level_1.levelNumbers)(difficulty);
    return [
        ...new Set([
            ...Object.keys((_a = level.freeTechs) !== null && _a !== void 0 ? _a : {}),
            ...((0, isHuman_1.default)(player, clients) ? [] : Object.keys((_b = level.aiFreeTechs) !== null && _b !== void 0 ? _b : {})),
            ...Object.keys((_d = (_c = (0, civilizationTable_1.civilizationOf)(player)) === null || _c === void 0 ? void 0 : _c.freeTechs) !== null && _d !== void 0 ? _d : {}),
        ]),
    ].map(advanceTable_1.advanceOf);
};
exports.startingAdvances = startingAdvances;
/** The best of what `player` knows how to train with no resource to go by, as `worth` has it, if any is worth anything. */
const best = (player, worth, { playerResearch }) => {
    const research = playerResearch.getByPlayer(player);
    return unitClasses_1.unitClasses
        .map(({ key }) => (0, training_1.unitFor)(player, key))
        .filter((known) => {
        var _a;
        return known !== null &&
            known.entry.bonusType === undefined &&
            known.entry.prereqBonuses === undefined &&
            [known.entry.prereqTech, ...((_a = known.entry.techTypes) !== null && _a !== void 0 ? _a : [])].every((key) => key === undefined || research.completed((0, advanceTable_1.advanceOf)(key)));
    })
        .reduce(([unit, most], known) => worth(known) > most ? [known.unit, worth(known)] : [unit, most], [null, 0])[0];
};
/**
 * Who `player` starts with: Settlers, and some to defend them, to work and to explore, each the best they know of. Computer
 *  players have more of each at the harder levels.
 */
const startingUnits = (player, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const level = (0, level_1.levelNumbers)(game.difficulty), computer = !(0, isHuman_1.default)(player, game.clients), defender = best(player, ({ entry }) => {
        var _a;
        return entry.cityDefense === undefined
            ? 0
            : ((_a = entry.combat) !== null && _a !== void 0 ? _a : 0) * (100 + entry.cityDefense);
    }, game), explorer = (_a = best(player, ({ entry }) => (entry.noBadGoodies ? entry.moves : 0), game)) !== null && _a !== void 0 ? _a : defender, some = (UnitType, count) => UnitType ? new Array(count).fill(UnitType) : [];
    return [
        ...some((_b = (0, training_1.unitFor)(player, 'Settler')) === null || _b === void 0 ? void 0 : _b.unit, ((_c = era.startingUnitMultiplier) !== null && _c !== void 0 ? _c : 0) +
            (computer ? (_d = level.aiStartingUnitMultiplier) !== null && _d !== void 0 ? _d : 0 : 0)),
        ...some(defender, ((_e = era.startingDefenseUnits) !== null && _e !== void 0 ? _e : 0) +
            (computer ? (_f = level.aiStartingDefenseUnits) !== null && _f !== void 0 ? _f : 0 : 0)),
        ...some((_g = (0, training_1.unitFor)(player, 'Worker')) === null || _g === void 0 ? void 0 : _g.unit, ((_h = era.startingWorkerUnits) !== null && _h !== void 0 ? _h : 0) +
            (computer ? (_j = level.aiStartingWorkerUnits) !== null && _j !== void 0 ? _j : 0 : 0)),
        ...some(explorer, ((_k = era.startingExploreUnits) !== null && _k !== void 0 ? _k : 0) +
            (computer ? (_l = level.aiStartingExploreUnits) !== null && _l !== void 0 ? _l : 0 : 0)),
    ];
};
exports.startingUnits = startingUnits;
exports.default = exports.startingUnits;
//# sourceMappingURL=starting.js.map