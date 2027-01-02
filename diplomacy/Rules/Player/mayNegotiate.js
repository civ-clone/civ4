"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MayNegotiate_1 = require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate");
/**
 * Nobody's units stop to talk: leaders are spoken to when a player wants to, which is for a `MayOpenTalks` rule to say, and
 *  computer players settle things between themselves.
 */
const getRules = () => [
    new MayNegotiate_1.default('civ4-diplomacy:player/may-negotiate/not-by-meeting', new Effect_1.default(() => false)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=mayNegotiate.js.map