"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.turnsStill = exports.forgetStillness = exports.stillSince = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const defines_1 = require("../../tables/defines");
const keyFor = (unit) => (0, StrategyNote_1.generateKey)('civ4-unit:still-since', unit);
/** Notes that `unit` has been where it is, doing nothing, since the `turn`th turn began. Kept in a note, so that a save has it. */
const stillSince = (unit, turn, { strategyNotes }) => strategyNotes.replace(new StrategyNote_1.default(keyFor(unit), turn));
exports.stillSince = stillSince;
const forgetStillness = (unit, { strategyNotes }) => {
    const note = strategyNotes.getByKey(keyFor(unit));
    if (note) {
        strategyNotes.unregister(note);
    }
};
exports.forgetStillness = forgetStillness;
/** How many turns `unit` has done nothing for, of as many as make any difference to how dug in it is. */
const turnsStill = (unit, { strategyNotes, turn }) => {
    var _a, _b;
    return Math.min(defines_1.defines.MAX_FORTIFY_TURNS, Math.max(0, turn.value() -
        ((_b = (_a = strategyNotes.getByKey(keyFor(unit))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : turn.value())));
};
exports.turnsStill = turnsStill;
//# sourceMappingURL=stillness.js.map