"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.outcomeOf = void 0;
const Villages_1 = require("../../Villages");
const goodies_1 = require("../../../tables/goodies");
const Action_1 = require("@civ-clone/core-goody-hut/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const apart_1 = require("../../../world/lib/apart");
const advanceTable_1 = require("../../../science/advanceTable");
const unitTable_1 = require("../../../unit/unitTable");
const training_1 = require("../../../unit/lib/training");
/** How many turns in a village first teaches a unit anything, and first gives one that attacks. */
const FIRST_LESSON = 10, FIRST_FIGHTER = 20;
/** How near a player's only city to a village is for it to be let be. */
const NEAR_THE_ONLY_CITY = 7;
/** Which of the table's outcomes each of what a village offered is. */
const keys = new WeakMap();
const outcomeOf = (action) => keys.get(action);
exports.outcomeOf = outcomeOf;
/** `sides` counted from nothing, as a die of the game's has it. */
const roll = (sides, rng) => Math.floor((sides !== null && sides !== void 0 ? sides : 0) * rng());
/** What could come of a unit going into a village. How likely each is comes after (`discovered`). */
const getRules = (game) => {
    const elapsed = () => game.turn.value() - 1, toLearn = (unit) => game.playerResearch
        .getByPlayer(unit.player())
        .available()
        .filter((advance) => { var _a; return (_a = (0, advanceTable_1.knownAdvance)(advance)) === null || _a === void 0 ? void 0 : _a.entry.goodyTech; }), kindOf = (entry, unit) => { var _a; return (0, training_1.unitFor)(unit.player(), (_a = entry.unitClass) !== null && _a !== void 0 ? _a : ''); }, offers = (entry) => entry.gold !== undefined
        ? [
            () => true,
            (hut, unit) => new Villages_1.Gold(hut, unit, game.playerTreasuries, entry.gold +
                roll(entry.goldRand1, game.rng) +
                roll(entry.goldRand2, game.rng)),
        ]
        : entry.mapRange !== undefined
            ? [() => true, (hut, unit) => new Villages_1.VillageMap(hut, unit, entry, game)]
            : entry.unitClass !== undefined
                ? [
                    (hut, unit) => {
                        const kind = kindOf(entry, unit);
                        return (kind !== null &&
                            (kind.entry.combat === undefined ||
                                kind.entry.onlyDefensive === true ||
                                elapsed() >= FIRST_FIGHTER));
                    },
                    (hut, unit) => new Villages_1.Nomads(hut, unit, kindOf(entry, unit).unit, game.rules),
                ]
                : entry.experience !== undefined
                    ? [
                        (hut, unit) => {
                            var _a;
                            return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatType) !== undefined &&
                                elapsed() >= FIRST_LESSON;
                        },
                        (hut, unit) => new Villages_1.VillageLesson(hut, unit, entry, game),
                    ]
                    : entry.healing !== undefined
                        ? [
                            (hut, unit) => { var _a; return unit.damage() >= ((_a = entry.damagePrereq) !== null && _a !== void 0 ? _a : 0); },
                            (hut, unit) => new Villages_1.VillageHealing(hut, unit, entry, game),
                        ]
                        : entry.tech
                            ? [
                                (hut, unit) => toLearn(unit).length > 0,
                                (hut, unit) => {
                                    const advances = toLearn(unit);
                                    return new Villages_1.Advance(hut, unit, game.playerResearch, game.rng, advances[roll(advances.length, game.rng)]);
                                },
                            ]
                            : [
                                (hut, unit) => {
                                    var _a;
                                    const cities = game.cities
                                        .getByPlayer(unit.player())
                                        .filter((city) => !city.destroyed());
                                    return (((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.noBadGoodies) !== true &&
                                        cities.length > 0 &&
                                        (cities.length > 1 ||
                                            (0, apart_1.apart)(hut.tile(), cities[0].tile()).distance >
                                                NEAR_THE_ONLY_CITY));
                                },
                                (hut, unit) => new Villages_1.VillageAmbush(hut, unit, entry, game),
                            ];
    return goodies_1.goodies.map((entry) => {
        const [when, outcome] = offers(entry);
        return new Action_1.default(`civ4-villages:goody-hut/action/${entry.key}`, new Criterion_1.default(when), new Effect_1.default((goodyHut, unit) => {
            const action = outcome(goodyHut, unit);
            keys.set(action, entry.key);
            return action;
        }));
    });
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map