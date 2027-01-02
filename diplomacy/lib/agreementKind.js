"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.kindOf = exports.forgetKind = exports.noteKind = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const keyFor = (agreement) => (0, StrategyNote_1.generateKey)('civ4-diplomacy:agreement-kind', agreement);
/** Kept in a note, so that a save has it. */
const noteKind = (agreement, kind, { strategyNotes }) => strategyNotes.replace(new StrategyNote_1.default(keyFor(agreement), kind));
exports.noteKind = noteKind;
const forgetKind = (agreement, { strategyNotes }) => {
    const note = strategyNotes.getByKey(keyFor(agreement));
    if (note) {
        strategyNotes.unregister(note);
    }
};
exports.forgetKind = forgetKind;
/** What `agreement` came of, or nothing of one nobody noted. */
const kindOf = (agreement, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(keyFor(agreement))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : null; };
exports.kindOf = kindOf;
//# sourceMappingURL=agreementKind.js.map