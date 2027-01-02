"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StopTradingTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** Breaking off everything that's agreed with a third player. Nothing stops anything new being agreed with them. */
class StopTradingTerm extends Term_1.default {
    constructor(from, to, against) {
        super(from, to);
        this._against = against;
        this.addKey('against');
    }
    against() {
        return this._against;
    }
}
exports.StopTradingTerm = StopTradingTerm;
exports.default = StopTradingTerm;
//# sourceMappingURL=StopTradingTerm.js.map