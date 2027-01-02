"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Approach = void 0;
const Offer_1 = require("@civ-clone/base-diplomacy/Offer");
/**
 * What a computer player's leader has come to a person with, of its own accord: an offer like any other, which also says why
 *  it's made, as a gift and a demand for the same thing aren't refused alike.
 */
class Approach extends Offer_1.default {
    constructor(deal, why, ...args) {
        super(deal, ...args);
        this._why = why;
        this.addKey('why');
    }
    why() {
        return this._why;
    }
}
exports.Approach = Approach;
exports.default = Approach;
//# sourceMappingURL=Approach.js.map