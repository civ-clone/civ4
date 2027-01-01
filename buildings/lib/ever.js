"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.noteLevel = exports.bestLevelEver = exports.noteCivilizations = exports.civilizationsEver = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
/** What has once been so counts ever after, for some of what can be built. Each is kept in a note, so that a save has it. */
const CIVILIZATIONS = 'civ4-buildings:most-civilizations';
const bestLevelKey = (player) => (0, StrategyNote_1.generateKey)('civ4-buildings:best-level', player);
const noted = (key, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(key)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
const note = (key, value, game) => {
    if (value > noted(key, game)) {
        game.strategyNotes.replace(new StrategyNote_1.StrategyNote(key, value));
    }
};
/** The most civilizations there have been at once: those since lost count still. */
const civilizationsEver = (game) => Math.max(noted(CIVILIZATIONS, game), (0, civilizations_1.default)(game.players.entries(), game.rules).length);
exports.civilizationsEver = civilizationsEver;
const noteCivilizations = (game) => note(CIVILIZATIONS, (0, exports.civilizationsEver)(game), game);
exports.noteCivilizations = noteCivilizations;
// A unit begins at level one, with nothing learnt.
const levelIn = (unit, game) => (0, experience_1.levelsTakenOf)(unit, (0, experience_1.experienceDependencies)(game)) + 1;
/** The highest level a unit of `player`'s has got to, whatever has become of it. */
const bestLevelEver = (player, game) => Math.max(noted(bestLevelKey(player), game), ...game.units.getByPlayer(player).map((unit) => levelIn(unit, game)));
exports.bestLevelEver = bestLevelEver;
/** As `unit` is lost. */
const noteLevel = (unit, game) => note(bestLevelKey(unit.player()), levelIn(unit, game), game);
exports.noteLevel = noteLevel;
//# sourceMappingURL=ever.js.map