"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eraOf = exports.eraIndex = void 0;
const advanceTable_1 = require("../advanceTable");
/** The era `playerResearch`'s player is in, by its place among `eras`: the latest they know an advance of. */
const eraIndex = (playerResearch) => Math.max(0, ...playerResearch
    .complete()
    .map((advance) => { var _a, _b; return (_b = (_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.era) !== null && _b !== void 0 ? _b : 0; }));
exports.eraIndex = eraIndex;
/** And what it's called. */
const eraOf = (playerResearch) => advanceTable_1.eras[(0, exports.eraIndex)(playerResearch)];
exports.eraOf = eraOf;
exports.default = exports.eraOf;
//# sourceMappingURL=era.js.map