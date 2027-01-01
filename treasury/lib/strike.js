"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.firstToGo = exports.setTurnsOnStrike = exports.turnsOnStrike = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const unitTable_1 = require("../../unit/unitTable");
const keyFor = (player) => (0, StrategyNote_1.generateKey)('civ4-treasury:strike', player);
/** How many turns in the whole game `player` hasn't been able to pay for what they have. Kept in a note, so that a save has it. */
const turnsOnStrike = (player, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(keyFor(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
exports.turnsOnStrike = turnsOnStrike;
const setTurnsOnStrike = (player, turns, game) => {
    if (turns !== (0, exports.turnsOnStrike)(player, game)) {
        game.strategyNotes.replace(new StrategyNote_1.StrategyNote(keyFor(player), turns));
    }
};
exports.setTurnsOnStrike = setTurnsOnStrike;
/** How much a unit is missed, by what it can do. Ours: the original goes by what its computer players would use it for. */
const worthOf = (entry) => entry.found
    ? 20
    : entry.builds
        ? entry.domain === 'Sea'
            ? 18
            : 10
        : entry.noBadGoodies
            ? 15
            : entry.spy
                ? 12
                : entry.religionSpreads || entry.corporationSpreads
                    ? 8
                    : entry.cityDefense
                        ? 6
                        : entry.domain === 'Immobile'
                            ? 4
                            : entry.domain === 'Land' && entry.combat
                                ? 2
                                : 1;
/** Which of `player`'s units goes when they can't be paid, or `null` if none can. */
const firstToGo = (player, game) => {
    var _a;
    const experience = (0, experience_1.experienceDependencies)(game), isGarrison = (unit) => { var _a; return unit.player() === player && ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.militaryHappiness) === true; }, [first] = game.units
        .getByPlayer(player)
        .flatMap((unit) => {
        var _a, _b, _c;
        const entry = (0, unitTable_1.unitEntry)(unit), tile = unit.tile(), inCity = game.cities.getByTile(tile) !== null;
        // Not with anybody aboard, nor the last on guard in a city, nor what nobody could have built.
        if (!(entry === null || entry === void 0 ? void 0 : entry.cost) ||
            ((_c = (_b = (_a = unit).hasCargo) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : false) ||
            (inCity &&
                isGarrison(unit) &&
                game.units.getByTile(tile).filter(isGarrison).length < 2)) {
            return [];
        }
        return [
            {
                unit,
                missed: (10000 +
                    Math.floor(game.rng() * 1000) +
                    entry.cost * 5 +
                    (0, experience_1.experienceOf)(unit, experience) * 20 +
                    ((0, experience_1.levelsTakenOf)(unit, experience) + 1) * 100) *
                    (inCity && unit.defence().value() > 0 ? 2 : 1) *
                    ((0, TileOwner_1.holderOf)(tile) === player ? 3 : 1) *
                    worthOf(entry),
            },
        ];
    })
        .sort((a, b) => a.missed - b.missed);
    return (_a = first === null || first === void 0 ? void 0 : first.unit) !== null && _a !== void 0 ? _a : null;
};
exports.firstToGo = firstToGo;
exports.default = exports.firstToGo;
//# sourceMappingURL=strike.js.map