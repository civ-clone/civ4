"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.powerOf = void 0;
const advanceTable_1 = require("../../science/advanceTable");
const score_1 = require("../../score/lib/score");
const unitTable_1 = require("../../unit/unitTable");
const buildings_1 = require("../../buildings/lib/buildings");
const sum = (values) => values.reduce((total, value) => total + (value !== null && value !== void 0 ? value : 0), 0);
/** How strong `player` is thought to be: by their units, what they've built and learnt for war, and half their people. */
const powerOf = (player, game) => sum(game.units.getByPlayer(player).map((unit) => { var _a; return (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.powerRating; })) +
    sum((0, buildings_1.workingFor)(player, game).map(({ entry }) => entry.powerRating)) +
    sum(game.playerResearch
        .getByPlayer(player)
        .complete()
        .map((advance) => { var _a; return (_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.entry.powerRating; })) +
    Math.floor((0, score_1.peopleOf)(player, game) / 2);
exports.powerOf = powerOf;
exports.default = exports.powerOf;
//# sourceMappingURL=power.js.map