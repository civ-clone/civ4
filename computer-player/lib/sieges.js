"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.soldiersOf = exports.soldiersWanted = exports.isSoldierType = exports.isOpen = exports.siegeOf = exports.outsideOf = exports.areEnough = exports.gatheredOn = exports.chanceAgainst = exports.holding = exports.canGo = exports.isSoldier = exports.FIT = exports.BATTERING = exports.LINGER = exports.PATIENCE = exports.FEWEST = void 0;
// The city a computer player is out to take, and who of its soldiers goes: which of its enemies' is nearest, where they
//  gather for it, and when there are enough of them. Ours, not how the original has its armies go about it.
const TerrainFeatures_1 = require("../../world/TerrainFeatures");
const wars_1 = require("../../diplomacy/lib/wars");
const guards_1 = require("./guards");
const City_1 = require("@civ-clone/core-city/City");
const Types_1 = require("../../unit/Types");
const Terrains_1 = require("../../world/Terrains");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const apart_1 = require("../../world/lib/apart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Attacker_1 = require("@civ-clone/base-strategy-ai/Rules/Attacker");
const odds_1 = require("./odds");
const unitTable_1 = require("../../unit/unitTable");
const strength_1 = require("@civ-clone/core-unit/strength");
/** The fewest who go for a city that's held. */
exports.FEWEST = 3;
/** How many turns they wait for more, once there are as many of them as of those who hold it and one more. */
exports.PATIENCE = 12;
/** And how many outside the city, before they give it up and go back for more. */
exports.LINGER = 5;
/** And how many turns after they set out they no longer wait for the walls to come down. */
exports.BATTERING = 15;
/** How much of itself a soldier has left, or it rests first. */
exports.FIT = 0.6;
const far = (from, to) => {
    const [a, b] = [from, to].map((at) => (at instanceof City_1.default ? at.tile() : at));
    return (0, apart_1.apart)(a, b).distance;
};
// What's in hand and not a fact of the game, so it isn't saved: after a load they gather again.
const sieges = new WeakMap();
/** Whether `unit` is one of those who take cities. */
const isSoldier = (unit, { rules }) => unit instanceof Types_1.Land &&
    !unit.destroyed() &&
    unit.attack().value() > 0 &&
    (0, Attacker_1.isAttackerBy)(rules, unit.constructor, unit.attack().value(), unit.defence().value());
exports.isSoldier = isSoldier;
/** Who stays to hold `tile` when the rest go: the best at holding it who's no use in a siege, or else the least use in one. */
const keeperOf = (tile, player, game) => {
    const worth = (unit) => (0, exports.isSoldier)(unit, game)
        ? -unit.attack().value()
        : 1000 + unit.defence().value(), [best] = [...(0, guards_1.guardsOn)(tile, player, game)].sort((a, b) => worth(b) - worth(a));
    return best !== null && best !== void 0 ? best : null;
};
/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
const canGo = (unit, game) => {
    const [left, whole] = unit.hitPoints();
    if (!(0, exports.isSoldier)(unit, game) || left < whole * exports.FIT) {
        return false;
    }
    if (game.cities.getByTile(unit.tile()) === null) {
        return true;
    }
    const keeper = keeperOf(unit.tile(), unit.player(), game);
    return keeper !== null && keeper !== unit;
};
exports.canGo = canGo;
/** Those who hold `tile` against `player`. */
const holding = (tile, player, game) => game.units
    .getByTile(tile)
    .filter((unit) => !unit.destroyed() &&
    unit.player() !== player &&
    unit.defence().value() > 0);
exports.holding = holding;
/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
const chanceAgainst = (unit, others, game) => Math.min(1, ...others.map((other) => {
    const [attack, defence] = (0, strength_1.default)(unit, other, game.rules);
    return (0, odds_1.oddsOf)(unit, other, attack.value(), defence.value(), game);
}));
exports.chanceAgainst = chanceAgainst;
/** The soldiers of `player`'s on `tile` that could go on from it. */
const gatheredOn = (tile, player, game) => game.units
    .getByTile(tile)
    .filter((unit) => unit.player() === player && (0, exports.canGo)(unit, game));
exports.gatheredOn = gatheredOn;
/** Whether those of `player`'s on `tile` are enough to take `target`: one of them is likely to win for each who holds it. */
const areEnough = (tile, { since, target }, player, game, patience = exports.PATIENCE) => {
    const soldiers = (0, exports.gatheredOn)(tile, player, game), others = (0, exports.holding)(target.tile(), player, game);
    return others.length === 0
        ? soldiers.length > 0
        : soldiers.length >= exports.FEWEST &&
            (soldiers.reduce((total, unit) => total + (0, exports.chanceAgainst)(unit, others, game), 0) >= others.length ||
                (soldiers.length > others.length &&
                    game.turn.value() - since >= patience));
};
exports.areEnough = areEnough;
/** Where beside `target` to gather: on a hill or in a wood if there is one, and as near to `from` as may be. */
const outsideOf = (target, from, player, game) => {
    const worth = (tile) => (game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => [TerrainFeatures_1.Hill, TerrainFeatures_1.Forest, TerrainFeatures_1.Jungle].some((Type) => feature instanceof Type))
        ? 2
        : 0) - far(from, tile), [best] = target
        .tile()
        .getNeighbours()
        .filter((tile) => tile.isLand() &&
        game.cities.getByTile(tile) === null &&
        !(tile.terrain() instanceof Terrains_1.Mountains) &&
        (0, exports.holding)(tile, player, game).length === 0)
        .sort((a, b) => worth(b) - worth(a));
    return best !== null && best !== void 0 ? best : null;
};
exports.outsideOf = outsideOf;
/** Whom `player` is fighting, the Barbarians among them. */
const foesOf = (player, game) => [
    ...(0, wars_1.atWarWith)(player, game),
    ...game.players.entries().filter((other) => (0, isBarbarian_1.default)(other)),
];
/** The cities it could go for, each with the city of its own to gather in, nearest first. */
const targetsOf = (player, game) => {
    const foes = new Set([
        ...foesOf(player, game),
        ...(0, wars_1.plansOf)(player, game).map((plan) => plan.against()),
    ]), ours = game.cities.getByPlayer(player);
    return [...foes]
        .flatMap((foe) => game.cities.getByPlayer(foe))
        .filter((city) => !city.destroyed() && (0, guards_1.knows)(player, city.tile(), game))
        .flatMap((city) => {
        const [camp] = ours
            .filter((own) => game.landMasses.getByTile(own.tile()) ===
            game.landMasses.getByTile(city.tile()))
            .sort((a, b) => far(a, city) - far(b, city));
        return camp === undefined ? [] : [[city, camp]];
    })
        .sort(([a, campA], [b, campB]) => far(a, campA) - far(b, campB));
};
/** The siege `player` is about, or null: looked at again each turn, and kept to while it can be. */
const siegeOf = (player, game) => {
    var _a;
    const turn = game.turn.value(), known = sieges.get(player);
    if (known !== undefined &&
        known.turn === turn &&
        !known.target.destroyed() &&
        known.target.player() !== player &&
        known.camp.player() === player) {
        return known;
    }
    const targets = targetsOf(player, game), kept = targets.find(([city]) => city === (known === null || known === void 0 ? void 0 : known.target)), [target, camp] = (_a = kept !== null && kept !== void 0 ? kept : targets[0]) !== null && _a !== void 0 ? _a : [];
    if (target === undefined || camp === undefined) {
        sieges.delete(player);
        return null;
    }
    const siege = kept !== undefined && known.camp === camp
        ? { ...known, turn }
        : {
            camp,
            left: turn,
            outside: null,
            since: turn,
            stormed: null,
            target,
            turn,
        };
    sieges.set(player, siege);
    return siege;
};
exports.siegeOf = siegeOf;
/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
const isOpen = ({ target }, player, game) => foesOf(player, game).includes(target.player());
exports.isOpen = isOpen;
/** Whether those who build `UnitType` want it for a siege, rather than to hold what they have. */
const isSoldierType = (UnitType, { rules }) => {
    var _a;
    const { combat = 0, domain } = (_a = (0, unitTable_1.unitEntry)(UnitType)) !== null && _a !== void 0 ? _a : {};
    return (domain === 'Land' &&
        combat > 0 &&
        (0, Attacker_1.isAttackerBy)(rules, UnitType, combat, combat));
};
exports.isSoldierType = isSoldierType;
/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over. */
const soldiersWanted = (player, game) => {
    const siege = (0, exports.siegeOf)(player, game);
    return siege === null
        ? 0
        : exports.FEWEST +
            Math.ceil((0, exports.holding)(siege.target.tile(), player, game).length * 1.5);
};
exports.soldiersWanted = soldiersWanted;
/** And how many it has that could go, hurt or not, or is training. */
const soldiersOf = (player, game) => game.units
    .getByPlayer(player)
    .filter((unit) => (0, exports.isSoldier)(unit, game) &&
    (game.cities.getByTile(unit.tile()) === null ||
        keeperOf(unit.tile(), player, game) !== unit)).length +
    game.cities.getByPlayer(player).filter((city) => {
        var _a;
        const Item = (_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item();
        return (typeof Item === 'function' &&
            Object.prototype.isPrototypeOf.call(Unit_1.default, Item) &&
            (0, exports.isSoldierType)(Item, game));
    }).length;
exports.soldiersOf = soldiersOf;
//# sourceMappingURL=sieges.js.map