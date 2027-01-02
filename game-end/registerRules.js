"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const victory_1 = require("./lib/victory");
const gameEndRules_1 = require("@civ-clone/base-game-end/lib/gameEndRules");
const inForce_1 = require("../councils/lib/inForce");
const calendar_1 = require("../game-year/lib/calendar");
const AREA = 'civ4-game-end', 
/** How many years before the end everybody hears that it's coming. */
WARNING_YEARS = 20;
const register = (game) => game.rules.register(...(0, gameEndRules_1.gameEndRules)(AREA, game), 
// Nor is there anybody else in the world once they all serve somebody.
(0, gameEndRules_1.victoryRule)(`${AREA}/vassals`, 'conquest', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.rulesAll)(player, game)), game), 
// Whoever's ship has arrived: it's had its chance to go astray by now.
(0, gameEndRules_1.victoryRule)(AREA, 'spaceship', () => {
    var _a;
    return (_a = game.spaceships
        .entries()
        .find((spaceship) => spaceship.successful() === true)) === null || _a === void 0 ? void 0 : _a.player();
}, game), (0, gameEndRules_1.victoryRule)(AREA, 'domination', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.dominates)(player, game)), game), (0, gameEndRules_1.victoryRule)(AREA, 'culture', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.winsByCulture)(player, game)), game), ...[
    ['Un', 'diplomacy'],
    ['Pope', 'faith'],
].map(([council, kind]) => (0, gameEndRules_1.victoryRule)(AREA, kind, () => (0, victory_1.contenders)(game).find((player) => (0, inForce_1.isChosenToWin)(player, council, game)), game)), (0, gameEndRules_1.victoryRule)(AREA, 'date', (turn) => (0, victory_1.bestAtTheEnd)(turn.value(), game), game), (0, gameEndRules_1.lastYearWarning)(AREA, (0, calendar_1.yearOf)(calendar_1.gameTurns + 1), WARNING_YEARS, game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map