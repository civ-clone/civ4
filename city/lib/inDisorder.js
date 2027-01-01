"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inDisorder = void 0;
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
/** Whether `city` does nothing at all for now, as one just taken, or anywhere under Anarchy. `yields` is what it has come to so far. */
const inDisorder = (city, yields, { rules }) => rules
    .process(CivilDisorder_1.default, city, yields)
    .some((result) => result);
exports.inDisorder = inDisorder;
exports.default = exports.inDisorder;
//# sourceMappingURL=inDisorder.js.map