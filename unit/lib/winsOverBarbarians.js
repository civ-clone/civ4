"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wonOverBarbarians = exports.winsOverBarbarians = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const keyFor = (player) => (0, StrategyNote_1.generateKey)('civ4-unit:wins-over-barbarians', player);
/** How many battles with barbarians `player` has won: the first few are made easy. */
const winsOverBarbarians = (player, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(keyFor(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
exports.winsOverBarbarians = winsOverBarbarians;
const wonOverBarbarians = (player, game) => game.strategyNotes.replace(new StrategyNote_1.default(keyFor(player), (0, exports.winsOverBarbarians)(player, game) + 1));
exports.wonOverBarbarians = wonOverBarbarians;
//# sourceMappingURL=winsOverBarbarians.js.map