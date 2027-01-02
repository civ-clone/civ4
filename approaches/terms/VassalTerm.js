"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VassalTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** Serving somebody from now on: having given in to them, if the two are at war. */
class VassalTerm extends Term_1.default {
    constructor(from, to, surrendering) {
        super(from, to);
        this._surrendering = surrendering;
        this.addKey('surrendering');
    }
    /** Whether it's to end a war. */
    surrendering() {
        return this._surrendering;
    }
}
exports.VassalTerm = VassalTerm;
exports.default = VassalTerm;
//# sourceMappingURL=VassalTerm.js.map