"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.totalOf = exports.modified = exports.defenceModifiers = exports.combatBonus = exports.ownAndPromoted = exports.isPromoted = exports.promoted = void 0;
const defence_1 = require("../../world/lib/defence");
const barbarians_1 = require("./barbarians");
const onTile_1 = require("../../world/lib/onTile");
const Air_1 = require("@civ-clone/base-unit-type-air/Air");
const Land_1 = require("@civ-clone/base-unit-type-land/Land");
const defines_1 = require("../../tables/defines");
const defence_2 = require("../../culture/lib/defence");
const fort_1 = require("../../improvements/lib/fort");
const terrainTable_1 = require("../../world/terrainTable");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const level_1 = require("../../difficulty/level");
const promotionTable_1 = require("../../promotions/promotionTable");
const stillness_1 = require("./stillness");
const unitTable_1 = require("../unitTable");
const sum = (amounts) => amounts.reduce((total, amount) => total + (amount !== null && amount !== void 0 ? amount : 0), 0);
/** What `unit`'s promotions add up to of `of`. */
const promoted = (unit, of, game) => sum((0, promotionTable_1.promotionEntriesOf)(unit, game).map((entry) => entry[of]));
exports.promoted = promoted;
/** The same of `of`, for `name`. */
const promotedFor = (unit, of, name, game) => name === undefined
    ? 0
    : sum((0, promotionTable_1.promotionEntriesOf)(unit, game).map((entry) => { var _a; return (_a = entry[of]) === null || _a === void 0 ? void 0 : _a[name]; }));
/** Whether any of `unit`'s promotions has `of`. */
const isPromoted = (unit, of, game) => (0, promotionTable_1.promotionEntriesOf)(unit, game).some((entry) => entry[of]);
exports.isPromoted = isPromoted;
/** What `unit` has of its own for `of`, and from its promotions. */
const ownAndPromoted = (unit, of, game) => {
    var _a, _b;
    return ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a[of]) !== null && _b !== void 0 ? _b : 0) +
        (0, exports.promoted)(unit, of === 'firstStrikes' ? 'firstStrikesChange' : of, game);
};
exports.ownAndPromoted = ownAndPromoted;
const growingOn = (tile, game) => game.terrainFeatures
    .getByTerrain(tile.terrain())
    .map((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.key; })
    .find((key) => key !== undefined), domainOf = (entry) => entry === null || entry === void 0 ? void 0 : entry.domain, 
// Against a kind of unit, both by what it is and by what it fights as.
against = (unit, other, classes, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const entry = (0, unitTable_1.unitEntry)(unit), theirs = (0, unitTable_1.unitEntry)(other), kind = theirs === null || theirs === void 0 ? void 0 : theirs.combatType;
    return [
        [(_a = theirs === null || theirs === void 0 ? void 0 : theirs.class) !== null && _a !== void 0 ? _a : '', (_d = (_b = entry === null || entry === void 0 ? void 0 : entry[classes]) === null || _b === void 0 ? void 0 : _b[(_c = theirs === null || theirs === void 0 ? void 0 : theirs.class) !== null && _c !== void 0 ? _c : '']) !== null && _d !== void 0 ? _d : 0],
        [
            kind !== null && kind !== void 0 ? kind : '',
            (kind === undefined ? 0 : (_f = (_e = entry === null || entry === void 0 ? void 0 : entry.unitCombatMods) === null || _e === void 0 ? void 0 : _e[kind]) !== null && _f !== void 0 ? _f : 0) +
                promotedFor(unit, 'unitCombatMods', kind, game),
        ],
        [
            (_g = domainOf(theirs)) !== null && _g !== void 0 ? _g : '',
            (_k = (_h = entry === null || entry === void 0 ? void 0 : entry.domainMods) === null || _h === void 0 ? void 0 : _h[(_j = domainOf(theirs)) !== null && _j !== void 0 ? _j : '']) !== null && _k !== void 0 ? _k : 0,
        ],
        ['Animal', (0, barbarians_1.isAnimal)(other) ? (_l = entry === null || entry === void 0 ? void 0 : entry.animalCombat) !== null && _l !== void 0 ? _l : 0 : 0],
    ];
}, 
// What the level gives people, and computer players, against beasts and barbarians: in percent, less than nothing for
//  these.
levelAgainst = (unit, other, game) => {
    var _a, _b;
    const level = (0, level_1.levelNumbers)(game.difficulty), human = (0, isHuman_1.isHuman)(other.player(), game.clients);
    return (((0, barbarians_1.isAnimal)(unit)
        ? (_a = (human ? level.animalBonus : level.aiAnimalBonus)) !== null && _a !== void 0 ? _a : 0
        : 0) +
        ((0, barbarians_1.isBarbarianUnit)(unit)
            ? (_b = (human ? level.barbarianBonus : level.aiBarbarianBonus)) !== null && _b !== void 0 ? _b : 0
            : 0));
};
/** What `unit` has for itself wherever it fights, in percent. */
const combatBonus = (unit, game) => (0, exports.promoted)(unit, 'combatPercent', game);
exports.combatBonus = combatBonus;
/**
 * What helps `defender` where it stands, or hinders it, in percent, by name. Every one of them counts for the defender:
 *  what an attacker is good at takes from it. They're added together, so a defence of nothing can't be. With no
 *  `attacker`, for showing what a unit has, it's only what it has against anybody.
 */
const defenceModifiers = (defender, attacker, game) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(defender), tile = defender.tile(), city = game.cities.getByTile(tile), inCity = (0, fort_1.isCityTo)(tile, defender.player(), game), hill = (0, onTile_1.isHill)(tile, game.terrainFeatures), growing = growingOn(tile, game), modifiers = [
        ['Promotions', (0, exports.combatBonus)(defender, game)],
        ...((entry === null || entry === void 0 ? void 0 : entry.noDefensiveBonus)
            ? []
            : [
                [tile.terrain().constructor.name, (0, defence_1.landDefence)(tile, game)],
                ['Hill', (0, defence_1.hillDefence)(tile, game)],
                ['Built', (0, fort_1.builtDefence)(tile, defender.player(), game)],
                [
                    'CityDefence',
                    city === null
                        ? 0
                        : (0, defence_2.cityDefence)(city, attacker !== null &&
                            !((_a = (0, unitTable_1.unitEntry)(attacker)) === null || _a === void 0 ? void 0 : _a.ignoreBuildingDefense), game),
                ],
                [
                    'Fortified',
                    defender instanceof Land_1.default
                        ? (0, stillness_1.turnsStill)(defender, game) * defines_1.defines.FORTIFY_MODIFIER_PER_TURN
                        : 0,
                ],
            ]),
        ['City', inCity ? (0, exports.ownAndPromoted)(defender, 'cityDefense', game) : 0],
        ['Hill', hill ? (0, exports.ownAndPromoted)(defender, 'hillsDefense', game) : 0],
        [growing !== null && growing !== void 0 ? growing : '', promotedFor(defender, 'featureDefenses', growing, game)],
    ];
    if (attacker !== null) {
        const from = attacker.tile();
        modifiers.push(['Level', levelAgainst(defender, attacker, game)], ['Level', -levelAgainst(attacker, defender, game)], [
            'CityAttack',
            inCity ? -(0, exports.ownAndPromoted)(attacker, 'cityAttack', game) : 0,
        ], [
            'City',
            inCity && (0, barbarians_1.isBarbarianUnit)(attacker)
                ? defines_1.defines.CITY_BARBARIAN_DEFENSE_MODIFIER
                : 0,
        ], ['HillAttack', hill ? -(0, exports.promoted)(attacker, 'hillsAttack', game) : 0], [
            'FeatureAttack',
            -promotedFor(attacker, 'featureAttacks', growing, game),
        ], ...against(defender, attacker, 'unitClassDefenseMods', game), ...against(attacker, defender, 'unitClassAttackMods', game).map(([name, percent]) => [name, -percent]), [
            'River',
            !(attacker instanceof Air_1.default) &&
                !(0, exports.isPromoted)(attacker, 'river', game) &&
                (0, onTile_1.riverBetween)(from, tile, game.terrainFeatures)
                ? -defines_1.defines.RIVER_ATTACK_MODIFIER
                : 0,
        ], [
            'Amphibious',
            attacker instanceof Land_1.default &&
                from.isWater() &&
                tile.isLand() &&
                !(0, exports.isPromoted)(attacker, 'amphib', game)
                ? -defines_1.defines.AMPHIB_ATTACK_MODIFIER
                : 0,
        ]);
    }
    return modifiers.filter(([, percent]) => percent !== 0);
};
exports.defenceModifiers = defenceModifiers;
/** `strength` with `percent` more, or less: what takes from it divides, so that it's never nothing. */
const modified = (strength, percent) => percent >= 0
    ? (strength * (100 + percent)) / 100
    : (strength * 100) / (100 - percent);
exports.modified = modified;
/** `modifiers` all together. */
const totalOf = (modifiers) => sum(modifiers.map(([, percent]) => percent));
exports.totalOf = totalOf;
//# sourceMappingURL=modifiers.js.map