"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const ever_1 = require("../../lib/ever");
/** The United Nations want only that there have been enough civilizations. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-buildings:player/turn-start/note-civilizations', new Effect_1.default(() => (0, ever_1.noteCivilizations)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map