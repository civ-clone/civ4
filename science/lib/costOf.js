"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.costOf = void 0;
const advanceTable_1 = require("../advanceTable");
/** What an advance costs, before anything else tells: nothing, for one that isn't the original's. */
const costOf = (advance) => { var _a, _b; return (_b = (_a = (0, advanceTable_1.knownAdvance)(advance)) === null || _a === void 0 ? void 0 : _a.entry.cost) !== null && _b !== void 0 ? _b : 0; };
exports.costOf = costOf;
exports.default = exports.costOf;
//# sourceMappingURL=costOf.js.map