"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warsBetween = void 0;
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
/** Every war there has been between `player` and `other`, over or not. */
const warsBetween = (player, other, { interactions }) => interactions
    .getByPlayers(player, other)
    .filter((interaction) => interaction instanceof Declarations_1.War);
exports.warsBetween = warsBetween;
exports.default = exports.warsBetween;
//# sourceMappingURL=warsBetween.js.map