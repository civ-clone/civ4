"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeighRival = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/** Choosing how much of the espionage points its player makes is gathered against `value`, beside everybody else they've met. */
class WeighRival extends PlayerAction_1.default {
    constructor(player, rival) {
        super(player, rival);
    }
}
exports.WeighRival = WeighRival;
exports.default = WeighRival;
//# sourceMappingURL=WeighRival.js.map