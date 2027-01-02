"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdoptCivicTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** Taking up a civic, for somebody else's sake: by the tables' name for it. */
class AdoptCivicTerm extends Term_1.default {
    constructor(from, to, civic) {
        super(from, to);
        this._civic = civic;
        this.addKey('civic');
    }
    civic() {
        return this._civic;
    }
}
exports.AdoptCivicTerm = AdoptCivicTerm;
exports.default = AdoptCivicTerm;
//# sourceMappingURL=AdoptCivicTerm.js.map