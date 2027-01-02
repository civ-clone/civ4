"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.soldiersOf = exports.soldiersWanted = exports.isSoldierType = exports.isOpen = exports.isHopeless = exports.isReady = exports.giveUp = exports.armyOf = exports.setOut = exports.siegeOf = exports.outsideOf = exports.isFree = exports.canSetOut = exports.areEnough = exports.isSiegeEngine = exports.isBattery = exports.gatheredAround = exports.isBeside = exports.gatheredOn = exports.chanceAgainst = exports.foesOn = exports.holding = exports.canGo = exports.isSoldier = exports.walkableFrom = exports.FAIR_CHANCE = exports.FIT = exports.REST = exports.BATTERING = exports.LINGER = exports.PATIENCE = exports.FEWEST = void 0;
// The city a computer player is out to take, and who of its soldiers goes: which of its enemies' is nearest, where they
//  gather for it, and when there are enough of them. Ours, not how the original has its armies go about it.
const TerrainFeatures_1 = require("../../world/TerrainFeatures");
const wars_1 = require("../../diplomacy/lib/wars");
const guards_1 = require("./guards");
const enemies_1 = require("../../diplomacy/lib/enemies");
const battle_1 = require("../../unit/lib/battle");
const City_1 = require("@civ-clone/core-city/City");
const Types_1 = require("../../unit/Types");
const Terrains_1 = require("../../world/Terrains");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const apart_1 = require("../../world/lib/apart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const Attacker_1 = require("@civ-clone/base-strategy-ai/Rules/Attacker");
const odds_1 = require("./odds");
const unitTable_1 = require("../../unit/unitTable");
const strength_1 = require("@civ-clone/core-unit/strength");
/** The fewest who go for a city that's held. */
exports.FEWEST = 3;
/** How many turns they wait for more, once there are as many of them as of those who hold it and one more. */
exports.PATIENCE = 12;
/**
 * And how many outside the city, once the walls are down and all of them are there, before they fall on it with no more
 *  than a fair chance. After twice as many they go back for more.
 */
exports.LINGER = 5;
/** How many turns they wait there for the walls to come down, and for the slowest to get there with what brings them down. */
exports.BATTERING = 15;
/** How long they look elsewhere first, or wait in camp, once they've given a city up. */
exports.REST = 20;
/** How much of itself a soldier has left, or it rests first. */
exports.FIT = 0.6;
/** The chance at which one of them goes on with an assault that has begun. */
exports.FAIR_CHANCE = 0.3;
const far = (from, to) => {
    const [a, b] = [from, to].map((at) => (at instanceof City_1.default ? at.tile() : at));
    return (0, apart_1.apart)(a, b).distance;
};
// What's in hand and not a fact of the game, so it isn't saved: after a load they gather again. Having none is kept for
//  the turn too, as each soldier and each city asks.
const sieges = new WeakMap();
const isWalkable = (tile) => tile.isLand() && !(tile.terrain() instanceof Terrains_1.Mountains);
// By any of its tiles, the land there is to walk over from it, found once a turn.
const walks = new WeakMap();
/** Everywhere that can be walked to from `start`, whoever is in the way. */
const walkableFrom = (start, game) => {
    var _a;
    const turn = game.turn.value();
    let known = walks.get(game.turn);
    if (known === undefined || known.turn !== turn) {
        known = { turn, byTile: new Map() };
        walks.set(game.turn, known);
    }
    const reached = (_a = known.byTile.get(start)) !== null && _a !== void 0 ? _a : new Set([start]);
    if (!known.byTile.has(start)) {
        // A set is walked through to what's added as it goes.
        reached.forEach((tile) => {
            known.byTile.set(tile, reached);
            tile
                .getNeighbours()
                .filter(isWalkable)
                .forEach((next) => reached.add(next));
        });
    }
    return reached;
};
exports.walkableFrom = walkableFrom;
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
const isFit = (unit, game) => {
    const [left, whole] = unit.hitPoints();
    return (0, exports.isSoldier)(unit, game) && left >= whole * exports.FIT;
};
/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
const canGo = (unit, game) => {
    if (!isFit(unit, game)) {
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
    .filter((unit) => !unit.destroyed() && unit.player() !== player && (0, battle_1.canDefend)(unit));
exports.holding = holding;
/** Whoever `player` can see on `tile` and is free to attack: nobody, if anybody there is at peace with them. */
const foesOn = (tile, player, game) => {
    const others = (0, exports.holding)(tile, player, game).filter((unit) => (0, seen_1.isSeenBy)(unit, player, game.rules));
    return others.every((unit) => (0, enemies_1.areEnemies)(unit.player(), player, game))
        ? others
        : [];
};
exports.foesOn = foesOn;
/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
const chanceAgainst = (unit, others, game) => Math.min(1, ...others.map((other) => {
    const [attack, defence] = (0, strength_1.default)(unit, other, game.rules);
    return (0, odds_1.oddsOf)(unit, other, attack.value(), defence.value(), game);
}));
exports.chanceAgainst = chanceAgainst;
/** The soldiers of `player`'s on `tile` that could go on from it. */
const gatheredOn = (tile, player, game) => {
    const isInCity = game.cities.getByTile(tile) !== null, keeper = isInCity ? keeperOf(tile, player, game) : null;
    return isInCity && keeper === null
        ? []
        : game.units
            .getByTile(tile)
            .filter((unit) => unit.player() === player && unit !== keeper && isFit(unit, game));
};
exports.gatheredOn = gatheredOn;
/** Whether `unit` is out beside `target`, and not in a city of its own there. */
const isBeside = (unit, target, game) => target.tile().isNeighbourOf(unit.tile()) &&
    game.cities.getByTile(unit.tile()) === null;
exports.isBeside = isBeside;
/** And all of those beside `target`, wherever they came up to it. */
const gatheredAround = (target, player, game) => target
    .tile()
    .getNeighbours()
    .filter((tile) => game.cities.getByTile(tile) === null)
    .flatMap((tile) => (0, exports.gatheredOn)(tile, player, game));
exports.gatheredAround = gatheredAround;
/** Whether `unit` can bring walls down. */
const isBattery = (unit) => { var _a, _b; return ((_b = (_a = (0, unitTable_1.unitEntry)(unit.constructor)) === null || _a === void 0 ? void 0 : _a.bombardRate) !== null && _b !== void 0 ? _b : 0) > 0; };
exports.isBattery = isBattery;
/** Whether `unit` is there to wear down all who hold a city, whatever becomes of it. */
const isSiegeEngine = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit.constructor)) === null || _a === void 0 ? void 0 : _a.combatType) === 'Siege'; };
exports.isSiegeEngine = isSiegeEngine;
/**
 * Whether `soldiers` of `player`'s are enough to take `siege`'s city: one of them is likely to win for each who holds it.
 *  Or, once they've waited long enough, more of them than hold it have a fair chance: before they set out with what
 *  brings walls down, nobody can tell, as it's the walls that make it hard.
 */
const areEnough = (soldiers, { outside, target }, player, game, isPatient) => {
    const others = (0, exports.holding)(target.tile(), player, game);
    if (others.length === 0) {
        return soldiers.length > 0;
    }
    const chances = soldiers.map((unit) => (0, exports.chanceAgainst)(unit, others, game));
    return (chances.reduce((total, chance) => total + chance, 0) >= others.length ||
        (isPatient &&
            soldiers.filter((unit, index) => (0, exports.isSiegeEngine)(unit) ||
                chances[index] >= exports.FAIR_CHANCE ||
                (outside === null && soldiers.some(exports.isBattery))).length > others.length));
};
exports.areEnough = areEnough;
/** Whether those gathered in camp are enough to set out. Each of them asks, and it's no small sum: no fewer than were too few this turn will do. */
const canSetOut = (siege, player, game) => {
    const turn = game.turn.value(), { judged, since, target, waits } = siege, soldiers = (0, exports.gatheredOn)(siege.camp.tile(), player, game);
    if (turn < waits ||
        !(0, exports.isOpen)(siege, player, game) ||
        ((judged === null || judged === void 0 ? void 0 : judged.turn) === turn && soldiers.length <= judged.soldiers) ||
        (soldiers.length < exports.FEWEST &&
            (0, exports.holding)(target.tile(), player, game).length > 0)) {
        return false;
    }
    const isEnough = (0, exports.areEnough)(soldiers, siege, player, game, turn - since >= exports.PATIENCE);
    siege.judged = isEnough ? null : { turn, soldiers: soldiers.length };
    return isEnough;
};
exports.canSetOut = canSetOut;
/** Whether `player` could gather on `tile`: nobody else is on it, whether or not they could hold it. */
const isFree = (tile, player, game) => game.cities.getByTile(tile) === null &&
    game.units
        .getByTile(tile)
        .every((unit) => unit.destroyed() || unit.player() === player);
exports.isFree = isFree;
/** How many tiles it is to everywhere that can be walked to from `start`, but through `around`. */
const waysFrom = (start, around) => {
    const ways = new Map([[start, 0]]);
    // A map is walked through to what's added as it goes.
    ways.forEach((way, tile) => tile
        .getNeighbours()
        .filter((next) => next !== around && !ways.has(next) && isWalkable(next))
        .forEach((next) => ways.set(next, way + 1)));
    return ways;
};
/**
 * Where beside `target` to gather, and how far it is there: on a hill or in a wood if there is one, and as near to `from`
 *  as may be, by the way there is to go.
 */
const outsideOf = (target, from, player, game) => {
    const ways = waysFrom(from, target.tile()), worth = (tile) => (game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => [TerrainFeatures_1.Hill, TerrainFeatures_1.Forest, TerrainFeatures_1.Jungle].some((Type) => feature instanceof Type))
        ? 2
        : 0) - ways.get(tile), [best] = target
        .tile()
        .getNeighbours()
        .filter((tile) => ways.has(tile) && (0, exports.isFree)(tile, player, game))
        .sort((a, b) => worth(b) - worth(a));
    return best === undefined ? null : [best, ways.get(best)];
};
exports.outsideOf = outsideOf;
/** Whom `player` is fighting, the Barbarians among them. */
const foesOf = (player, game) => [
    ...(0, wars_1.atWarWith)(player, game),
    ...game.players
        .entries()
        .filter((other) => other !== player && (0, isBarbarian_1.default)(other)),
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
            .filter((own) => (0, exports.walkableFrom)(own.tile(), game).has(city.tile()))
            .sort((a, b) => far(a, city) - far(b, city));
        return camp === undefined ? [] : [[city, camp]];
    })
        .sort(([a, campA], [b, campB]) => far(a, campA) - far(b, campB));
};
/** The siege `player` is about, or null: looked at again each turn, and kept to while it can be. */
const siegeOf = (player, game) => {
    var _a, _b, _c, _d;
    const turn = game.turn.value(), last = sieges.get(player), known = (_a = last === null || last === void 0 ? void 0 : last.siege) !== null && _a !== void 0 ? _a : null;
    if ((last === null || last === void 0 ? void 0 : last.turn) === turn &&
        (known === null ||
            (!known.target.destroyed() &&
                known.target.player() !== player &&
                !known.camp.destroyed() &&
                known.camp.player() === player))) {
        return known;
    }
    const givenUp = (_b = last === null || last === void 0 ? void 0 : last.givenUp) !== null && _b !== void 0 ? _b : new WeakMap(), targets = targetsOf(player, game), isRested = ([city]) => { var _a; return turn - ((_a = givenUp.get(city)) !== null && _a !== void 0 ? _a : -Infinity) >= exports.REST; }, kept = targets.find(([city]) => city === (known === null || known === void 0 ? void 0 : known.target)), chosen = kept !== undefined && (isRested(kept) || known.outside !== null)
        ? kept
        : (_d = (_c = targets.find(isRested)) !== null && _c !== void 0 ? _c : kept) !== null && _d !== void 0 ? _d : targets[0];
    if (chosen === undefined) {
        sieges.set(player, { siege: null, turn, givenUp });
        return null;
    }
    const [target, camp] = chosen, siege = known !== null && chosen === kept
        ? known
        : {
            army: new Set(),
            arrived: null,
            camp,
            expected: null,
            judged: null,
            left: turn,
            looked: null,
            open: null,
            outside: null,
            since: turn,
            stormed: null,
            target,
            waits: turn,
            way: 0,
        };
    // Founded or taken since, or the last one lost: it's nothing to those who are on their way.
    siege.camp = camp;
    sieges.set(player, { siege, turn, givenUp });
    return siege;
};
exports.siegeOf = siegeOf;
/** All those gathered in camp set out for `outside`, `way` tiles off. */
const setOut = (siege, [outside, way], player, game) => {
    siege.army = new Set((0, exports.gatheredOn)(siege.camp.tile(), player, game));
    siege.arrived = null;
    siege.expected = null;
    siege.judged = null;
    siege.left = game.turn.value();
    siege.looked = null;
    siege.open = null;
    siege.outside = outside;
    siege.stormed = null;
    siege.way = way;
};
exports.setOut = setOut;
/** Those who set out and can still fight. */
const armyOf = ({ army }, game) => [...army].filter((unit) => isFit(unit, game));
exports.armyOf = armyOf;
/** They go back for more, or for another city if there's one they haven't lately given up. */
const giveUp = (siege, player, game) => {
    var _a;
    const turn = game.turn.value();
    siege.army = new Set();
    siege.outside = null;
    siege.since = turn;
    siege.waits = turn + exports.REST;
    (_a = sieges.get(player)) === null || _a === void 0 ? void 0 : _a.givenUp.set(siege.target, turn);
};
exports.giveUp = giveUp;
/** How much longer than the quickest of them the slowest may take. */
const behind = ({ way }) => Math.ceil(way / 2);
/** Whether there's nothing left to wait for at the city: `isBattered` is whether its walls are down. */
const isReady = (siege, isBattered, game) => {
    const waited = game.turn.value() - siege.arrived, army = (0, exports.armyOf)(siege, game);
    return ((isBattered ||
        waited >= exports.BATTERING + behind(siege) ||
        !army.some(exports.isBattery)) &&
        (waited >= exports.LINGER * 2 + behind(siege) ||
            army.every((unit) => (0, exports.isBeside)(unit, siege.target, game))));
};
exports.isReady = isReady;
/** Whether nothing will come of it: none of them is left, they can't get there, or they're too few now that they have. */
const isHopeless = (siege, game) => {
    const turn = game.turn.value(), { arrived, expected, left, open, stormed, way } = siege;
    return ((0, exports.armyOf)(siege, game).length === 0 ||
        (arrived === null
            ? turn - left > exports.LINGER * 2 + 2 * way
            : open !== null &&
                turn - Math.max(open, stormed !== null && stormed !== void 0 ? stormed : open, expected !== null && expected !== void 0 ? expected : open) > exports.LINGER * 2));
};
exports.isHopeless = isHopeless;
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
/** And how many it has that could walk there, hurt or not, or is training. */
const soldiersOf = (player, game) => {
    const siege = (0, exports.siegeOf)(player, game), walks = siege && (0, exports.walkableFrom)(siege.camp.tile(), game), walksTo = (tile) => walks === null || walks.has(tile);
    return (game.units
        .getByPlayer(player)
        .filter((unit) => (0, exports.isSoldier)(unit, game) &&
        walksTo(unit.tile()) &&
        (game.cities.getByTile(unit.tile()) === null ||
            keeperOf(unit.tile(), player, game) !== unit)).length +
        game.cities.getByPlayer(player).filter((city) => {
            var _a;
            const Item = (_a = game.cityBuilds
                .getByCity(city)
                .building()) === null || _a === void 0 ? void 0 : _a.item();
            return (typeof Item === 'function' &&
                Object.prototype.isPrototypeOf.call(Unit_1.default, Item) &&
                (0, exports.isSoldierType)(Item, game) &&
                walksTo(city.tile()));
        }).length);
};
exports.soldiersOf = soldiersOf;
//# sourceMappingURL=sieges.js.map