"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConvertTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** Taking up a religion as the state's, for somebody else's sake. */
class ConvertTerm extends Term_1.default {
    constructor(from, to, religion) {
        super(from, to);
        this._religion = religion;
        this.addKey('religion');
    }
    religion() {
        return this._religion;
    }
}
exports.ConvertTerm = ConvertTerm;
exports.default = ConvertTerm;
//# sourceMappingURL=ConvertTerm.js.map