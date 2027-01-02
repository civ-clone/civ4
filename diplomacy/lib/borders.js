"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowsOpenBorders = exports.haveOpenBorders = void 0;
const enemies_1 = require("./enemies");
const advanceTable_1 = require("../../science/advanceTable");
const letsThrough_1 = require("@civ-clone/base-deal-term-right-of-passage/letsThrough");
/** Whether `player` and `other` have opened their borders to each other, and so trade, if they aren't at war. */
const haveOpenBorders = (player, other, game) => !(0, enemies_1.areEnemies)(player, other, game) &&
    (0, letsThrough_1.letsThrough)(game, player, other) &&
    (0, letsThrough_1.letsThrough)(game, other, player);
exports.haveOpenBorders = haveOpenBorders;
/** Whether `player` has learnt how borders are opened: one of the two has to have. */
const knowsOpenBorders = (player, { playerResearch }) => playerResearch
    .getByPlayer(player)
    .complete()
    .some((advance) => { var _a; return ((_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.entry.openBordersTrading) === true; });
exports.knowsOpenBorders = knowsOpenBorders;
exports.default = exports.haveOpenBorders;
//# sourceMappingURL=borders.js.map