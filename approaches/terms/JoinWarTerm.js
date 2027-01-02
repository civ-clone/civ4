"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JoinWarTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** Going to war with a third player, at once. How long for is up to whoever does. */
class JoinWarTerm extends Term_1.default {
    constructor(from, to, against) {
        super(from, to);
        this._against = against;
        this.addKey('against');
    }
    against() {
        return this._against;
    }
}
exports.JoinWarTerm = JoinWarTerm;
exports.default = JoinWarTerm;
//# sourceMappingURL=JoinWarTerm.js.map