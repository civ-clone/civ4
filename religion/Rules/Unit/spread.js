"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.missionChance = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const spread_1 = require("../../lib/spread");
const religions_1 = require("../../lib/religions");
const religionTable_1 = require("../../religionTable");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Spread_1 = require("@civ-clone/core-religion/Rules/Spread");
const SpreadReligion_1 = require("@civ-clone/core-religion/SpreadReligion");
const unitTable_1 = require("../../../unit/unitTable");
/** How likely a Missionary of `chance` is to have a religion take hold in `city`, in a hundred: less among strangers, and the more others are there. */
const missionChance = (unit, city, chance, game) => {
    const own = city.player() === unit.player() ? chance : Math.floor(chance / 2), all = religionTable_1.religionTable.length;
    return (own +
        Math.floor(((all - (0, religions_1.religionsIn)(city, game).length) * (100 - own)) / all));
};
exports.missionChance = missionChance;
const getRules = (game) => [
    ...religionTable_1.religionTable.map((known) => new Action_1.Action(`civ4-religion:unit/action/spread/${known.entry.key}`, Action_1.isCurrentTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => {
        var _a, _b, _c;
        return ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.religionSpreads) === null || _b === void 0 ? void 0 : _b[known.entry.key]) !== null && _c !== void 0 ? _c : 0) > 0 &&
            (0, religions_1.foundedAs)(known, game) !== null;
    }), new Criterion_1.default((unit, to) => {
        const city = game.cities.getByTile(to);
        return (city !== null &&
            !(0, religions_1.religionsIn)(city, game).includes(known) &&
            // A player's own may take whatever they like to them.
            (city.player() === unit.player() || (0, spread_1.mayTakeHold)(city, known, game)));
    }), new Effect_1.default((unit, to, from = unit.tile()) => new SpreadReligion_1.default(from, to, unit, game.cities.getByTile(to), (0, religions_1.foundedAs)(known, game), game.rules)))),
    // It may come to nothing, and the Missionary is spent either way.
    new Spread_1.default('civ4-religion:unit/spread', new Effect_1.default((unit, city, religion) => {
        var _a, _b, _c;
        const known = (0, religionTable_1.knownReligion)(religion.religion());
        if (known === null) {
            return;
        }
        const succeeds = Math.floor(game.rng() * 100) <
            (0, exports.missionChance)(unit, city, (_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.religionSpreads) === null || _b === void 0 ? void 0 : _b[known.entry.key]) !== null && _c !== void 0 ? _c : 0, game);
        if (succeeds) {
            (0, spread_1.giveReligion)(city, known, game);
        }
        game.engine.emit('religion:mission', unit, city, religion, succeeds);
        unit.destroy();
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spread.js.map