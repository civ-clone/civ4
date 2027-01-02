"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.soldiersOf = exports.soldiersWanted = exports.isSoldierType = exports.isOpen = exports.isForlorn = exports.isOverlong = exports.giveUp = exports.arrive = exports.setOut = exports.siegeOf = exports.outsideOf = exports.areEnough = exports.gatheredAround = exports.gatheredOn = exports.chanceAgainst = exports.foesOn = exports.holding = exports.canGo = exports.isSoldier = exports.walkableFrom = exports.FIT = exports.REST = exports.BATTERING = exports.LINGER = exports.PATIENCE = exports.FEWEST = void 0;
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
/** And how many outside the city, before they give it up and go back for more. */
exports.LINGER = 5;
/** And how many turns after they get there they no longer wait for the walls to come down. */
exports.BATTERING = 15;
/** How long they look elsewhere first, once they've given a city up. */
exports.REST = 20;
/** How much of itself a soldier has left, or it rests first. */
exports.FIT = 0.6;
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
/** And all of those beside `target`, wherever they came up to it. */
const gatheredAround = (target, player, game) => target
    .tile()
    .getNeighbours()
    .filter((tile) => game.cities.getByTile(tile) === null)
    .flatMap((tile) => (0, exports.gatheredOn)(tile, player, game));
exports.gatheredAround = gatheredAround;
/** Whether `soldiers` of `player`'s are enough to take `siege`'s city: one of them is likely to win for each who holds it. */
const areEnough = (soldiers, siege, player, game, patience = exports.PATIENCE) => {
    const turn = game.turn.value(), others = (0, exports.holding)(siege.target.tile(), player, game), { short } = siege;
    if (others.length === 0) {
        return soldiers.length > 0;
    }
    // Each of them asks, and it's no small sum: no fewer than were too few this turn will do.
    if (soldiers.length < exports.FEWEST ||
        ((short === null || short === void 0 ? void 0 : short.turn) === turn &&
            soldiers.length <= short.soldiers &&
            others.length >= short.others)) {
        return false;
    }
    const isEnough = (soldiers.length > others.length && turn - siege.since >= patience) ||
        soldiers.reduce((total, unit) => total + (0, exports.chanceAgainst)(unit, others, game), 0) >= others.length;
    siege.short = isEnough
        ? null
        : { turn, soldiers: soldiers.length, others: others.length };
    return isEnough;
};
exports.areEnough = areEnough;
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
        .filter((tile) => ways.has(tile) &&
        game.cities.getByTile(tile) === null &&
        (0, exports.holding)(tile, player, game).length === 0)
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
    const givenUp = (_b = last === null || last === void 0 ? void 0 : last.givenUp) !== null && _b !== void 0 ? _b : new WeakMap(), targets = targetsOf(player, game), isRested = ([city]) => { var _a; return turn - ((_a = givenUp.get(city)) !== null && _a !== void 0 ? _a : -Infinity) >= exports.REST; }, kept = targets.find(([city]) => city === (known === null || known === void 0 ? void 0 : known.target)), chosen = kept !== undefined && isRested(kept)
        ? kept
        : (_d = (_c = targets.find(isRested)) !== null && _c !== void 0 ? _c : kept) !== null && _d !== void 0 ? _d : targets[0];
    if (chosen === undefined) {
        sieges.set(player, { siege: null, turn, givenUp });
        return null;
    }
    const [target, camp] = chosen, siege = known !== null && chosen === kept && known.camp === camp
        ? known
        : {
            arrived: null,
            camp,
            left: turn,
            outside: null,
            short: null,
            since: turn,
            stormed: null,
            target,
            there: new WeakSet(),
            waits: turn,
            way: 0,
        };
    sieges.set(player, { siege, turn, givenUp });
    return siege;
};
exports.siegeOf = siegeOf;
/** They set out for `outside`, `way` tiles off. */
const setOut = (siege, [outside, way], game) => {
    siege.arrived = null;
    siege.left = siege.since = game.turn.value();
    siege.outside = outside;
    siege.short = null;
    siege.there = new WeakSet();
    siege.way = way;
};
exports.setOut = setOut;
/** `unit` is beside the city: what they wait for, they wait for from when the last of them got there. */
const arrive = (siege, unit, game) => {
    var _a;
    if (siege.there.has(unit)) {
        return;
    }
    siege.there.add(unit);
    siege.since = game.turn.value();
    (_a = siege.arrived) !== null && _a !== void 0 ? _a : (siege.arrived = siege.since);
};
exports.arrive = arrive;
/** They go back for more, or for another city if there's one they haven't lately given up. */
const giveUp = (siege, player, game) => {
    var _a;
    const turn = game.turn.value();
    siege.outside = null;
    siege.stormed = null;
    siege.since = turn;
    // The way is no better for there being more of them.
    if (siege.arrived === null) {
        siege.waits = turn + exports.REST;
    }
    (_a = sieges.get(player)) === null || _a === void 0 ? void 0 : _a.givenUp.set(siege.target, turn);
};
exports.giveUp = giveUp;
/** Whether they've been longer on the way, or at the city, than they ever should be. */
const isOverlong = ({ arrived, left, way }, game) => arrived === null
    ? game.turn.value() - left > exports.LINGER * 2 + 2 * way
    : game.turn.value() - arrived > exports.BATTERING + exports.LINGER * 2 + way;
exports.isOverlong = isOverlong;
/** Whether nobody else has come for so long that nobody will: the slowest take about twice as long as the quickest. */
const isForlorn = ({ since, way }, game) => game.turn.value() - since > exports.LINGER * 2 + Math.ceil(way / 2);
exports.isForlorn = isForlorn;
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