"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const settle_1 = require("../../lib/settle");
const unitTable_1 = require("../../../unit/unitTable");
/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves. */
const getRules = (game) => [
    new Moved_1.default('civ4-happiness:unit/moved/garrison', new Priorities_1.Low(), new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militaryHappiness) === true; }), new Effect_1.default((unit, action) => [action.from(), action.to()].forEach((tile) => {
        const city = game.cities.getByTile(tile);
        if ((city === null || city === void 0 ? void 0 : city.player()) === unit.player()) {
            (0, settle_1.settle)(city, game);
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map