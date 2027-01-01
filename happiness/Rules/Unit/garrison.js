"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const settle_1 = require("../../lib/settle");
const unitTable_1 = require("../../../unit/unitTable");
/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves or is lost. */
const getRules = (game) => {
    const guards = new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militaryHappiness) === true; }), tell = (unit, ...tiles) => tiles.forEach((tile) => {
        const city = game.cities.getByTile(tile);
        if ((city === null || city === void 0 ? void 0 : city.player()) === unit.player() && !city.destroyed()) {
            (0, settle_1.settle)(city, game);
        }
    }), here = new Effect_1.default((unit) => tell(unit, unit.tile()));
    return [
        new Created_1.default('civ4-happiness:unit/created/garrison', new Priorities_1.Low(), guards, here),
        new Destroyed_1.default('civ4-happiness:unit/destroyed/garrison', new Priorities_1.Low(), guards, here),
        new Moved_1.default('civ4-happiness:unit/moved/garrison', new Priorities_1.Low(), guards, new Effect_1.default((unit, action) => tell(unit, action.from(), action.to()))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=garrison.js.map