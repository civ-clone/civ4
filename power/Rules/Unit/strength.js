"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MilitaryStrength_1 = require("@civ-clone/core-power/Rules/MilitaryStrength");
const unitTable_1 = require("../../../unit/unitTable");
/** What a unit adds to its player's strength: what it's rated at, in attack only if it ever does. */
const getRules = () => [
    new MilitaryStrength_1.default('civ4-power:unit/strength', new Effect_1.default((unit) => {
        var _a;
        const entry = (0, unitTable_1.unitEntry)(unit), rating = (_a = entry === null || entry === void 0 ? void 0 : entry.powerRating) !== null && _a !== void 0 ? _a : 0;
        return { attack: (entry === null || entry === void 0 ? void 0 : entry.onlyDefensive) ? 0 : rating, defence: rating };
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=strength.js.map