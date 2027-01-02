"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agreementsBetween = void 0;
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
/** Everything that's agreed between the two just now. */
const agreementsBetween = (player, other, game) => game
    .extension(Agreement_1.agreements)
    .getByPlayer(player)
    .filter((agreement) => agreement.players().includes(other));
exports.agreementsBetween = agreementsBetween;
exports.default = exports.agreementsBetween;
//# sourceMappingURL=agreements.js.map