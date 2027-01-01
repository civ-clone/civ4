"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdoptReligion = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/** Taking up `value` as the religion of the state, or none. */
class AdoptReligion extends PlayerAction_1.default {
    constructor(player, religion) {
        super(player, religion);
    }
}
exports.AdoptReligion = AdoptReligion;
exports.default = AdoptReligion;
//# sourceMappingURL=AdoptReligion.js.map