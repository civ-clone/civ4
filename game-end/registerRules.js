"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const victory_1 = require("./lib/victory");
const gameEndRules_1 = require("@civ-clone/base-game-end/lib/gameEndRules");
const calendar_1 = require("../game-year/lib/calendar");
const AREA = 'civ4-game-end', 
/** How many years before the end everybody hears that it's coming. */
WARNING_YEARS = 20;
const register = (game) => game.rules.register(...(0, gameEndRules_1.gameEndRules)(AREA, game), (0, gameEndRules_1.victoryRule)(AREA, 'domination', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.dominates)(player, game)), game), (0, gameEndRules_1.victoryRule)(AREA, 'culture', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.winsByCulture)(player, game)), game), (0, gameEndRules_1.victoryRule)(AREA, 'date', (turn) => (0, victory_1.bestAtTheEnd)(turn.value(), game), game), (0, gameEndRules_1.lastYearWarning)(AREA, (0, calendar_1.yearOf)(calendar_1.gameTurns + 1), WARNING_YEARS, game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map