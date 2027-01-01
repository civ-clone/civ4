"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdoptCivics = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/** A revolution: taking up one or more of the civics in `value`, by their names, each in the place of the one of its kind. */
class AdoptCivics extends PlayerAction_1.default {
    constructor(player, civics) {
        super(player, civics);
    }
}
exports.AdoptCivics = AdoptCivics;
exports.default = AdoptCivics;
//# sourceMappingURL=AdoptCivics.js.map