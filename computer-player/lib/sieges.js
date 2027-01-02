"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wantsEngines = exports.isBatteryType = exports.soldiersOf = exports.soldiersWanted = exports.isOpen = exports.isHopeless = exports.isReady = exports.giveUp = exports.armyOf = exports.setOut = exports.isForSiege = exports.siegeOf = exports.outsideOf = exports.isFree = exports.canSetOut = exports.areEnough = exports.hasWalls = exports.isBattery = exports.gatheredAround = exports.isBeside = exports.gatheredOn = exports.foesOn = exports.holding = exports.canGo = exports.isSoldier = exports.isSoldierType = exports.walkableFrom = exports.FAIR_CHANCE = exports.EVEN = exports.LIKELY = exports.FIT = exports.FARTHEST = exports.REST = exports.BATTERING = exports.LINGER = exports.GATHERING = exports.FEWEST = void 0;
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
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const borders_1 = require("../../diplomacy/lib/borders");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const assault_1 = require("./assault");
const defence_1 = require("../../culture/lib/defence");
const unitTable_1 = require("../../unit/unitTable");
/** The fewest who go for a city that's held. */
exports.FEWEST = 3;
/** How many turns they gather for a city before they look for another to go for. */
exports.GATHERING = 30;
/**
 * And how many outside the city, once the walls are down and all of them are there, before they fall on it with no more
 *  than an even chance. After twice as many they go back for more.
 */
exports.LINGER = 5;
/** How many turns they wait there for the walls to come down, and for the slowest to get there with what brings them down. */
exports.BATTERING = 15;
/** How long they look elsewhere first, or wait in camp, once they've given a city up. */
exports.REST = 20;
/** How many tiles off a city may be, by the way there is to go, and still be one to go for. */
exports.FARTHEST = 30;
/** How much of itself a soldier has left, or it rests first. */
exports.FIT = 0.6;
/** How likely all of them together are to take a city, before they set out for it or fall on it. */
exports.LIKELY = 0.75;
/** And once they've waited there, or the assault has begun. */
exports.EVEN = 0.5;
/** The chance at which one of them goes on by itself with an assault that has begun. */
exports.FAIR_CHANCE = 0.3;
// What's in hand and not a fact of the game, so it isn't saved: after a load they gather again. Having none is kept for
//  the turn too, as each soldier and each city asks.
const sieges = new WeakMap();
/** Whom `player` is fighting, the Barbarians among them. */
const foesOf = (player, game) => [
    ...(0, wars_1.atWarWith)(player, game),
    ...game.players
        .entries()
        .filter((other) => other !== player && (0, isBarbarian_1.default)(other)),
];
/** And whom it means to. */
const quarryOf = (player, game) => new Set([
    ...foesOf(player, game),
    ...(0, wars_1.plansOf)(player, game).map((plan) => plan.against()),
]);
/**
 * Whether `player`'s soldiers can go on over `tile`, whoever's there now: on foot, and not through the land of anybody who
 *  won't let them in, or a city that isn't theirs.
 */
const passable = (player, game) => {
    const quarry = quarryOf(player, game), isLetIn = new Map();
    return (tile) => {
        if (!tile.isLand() || tile.terrain() instanceof Terrains_1.Mountains) {
            return false;
        }
        const city = game.cities.getByTile(tile), holder = (0, TileOwner_1.holderOf)(tile);
        if (city !== null && city.player() !== player) {
            return false;
        }
        if (holder === null || holder === player || quarry.has(holder)) {
            return true;
        }
        if (!isLetIn.has(holder)) {
            isLetIn.set(holder, (0, enemies_1.areEnemies)(player, holder, game) ||
                (0, borders_1.haveOpenBorders)(player, holder, game));
        }
        return isLetIn.get(holder);
    };
};
// By any of its tiles, the land there is for a player to walk over from it, found once a turn.
const walks = new WeakMap();
/** Everywhere `player` can walk to from `start`, whoever is in the way: up to a city of somebody else's, but no further. */
const walkableFrom = (start, player, game) => {
    const turn = game.turn.value();
    let known = walks.get(player);
    if (known === undefined || known.turn !== turn) {
        known = { turn, byTile: new Map() };
        walks.set(player, known);
    }
    const found = known.byTile.get(start);
    if (found !== undefined) {
        return found;
    }
    const reached = new Set([start]), isOpenTo = passable(player, game);
    // A set is walked through to what's added as it goes.
    reached.forEach((tile) => {
        if (!isOpenTo(tile)) {
            return;
        }
        known.byTile.set(tile, reached);
        tile
            .getNeighbours()
            .filter((next) => isOpenTo(next) || game.cities.getByTile(next) !== null)
            .forEach((next) => reached.add(next));
    });
    return reached;
};
exports.walkableFrom = walkableFrom;
/**
 * Whether `UnitType` is one of those who take cities: it's meant for attacking, if for other things too, as Axemen are, and
 *  not first of all for holding a city. More than `Attacker` has, which is for who attacks by themselves.
 */
const isSoldierType = (UnitType) => {
    var _a;
    const { combat = 0, defaultUnitAI, domain, noCapture, unitAIs, } = (_a = (0, unitTable_1.unitEntry)(UnitType)) !== null && _a !== void 0 ? _a : {};
    return (domain === 'Land' &&
        combat > 0 &&
        noCapture !== true &&
        defaultUnitAI !== 'CityDefense' &&
        Boolean((unitAIs === null || unitAIs === void 0 ? void 0 : unitAIs.Attack) || (unitAIs === null || unitAIs === void 0 ? void 0 : unitAIs.AttackCity)));
};
exports.isSoldierType = isSoldierType;
/** Whether `unit` is one of them. */
const isSoldier = (unit) => unit instanceof Types_1.Land &&
    !unit.destroyed() &&
    unit.attack().value() > 0 &&
    (0, exports.isSoldierType)(unit.constructor);
exports.isSoldier = isSoldier;
/**
 * Who stays to hold `tile` when the rest go: the best at holding it who are no use in a siege, and then the least use in
 *  one. Always somebody, and one more to go with whoever's off to found a city, and enough of them to be as strong as
 *  `threat`.
 */
const keepersOf = (tile, player, game, threat = 0) => {
    const worth = (unit) => (0, exports.isSoldier)(unit) ? -unit.attack().value() : 1000 + unit.defence().value(), keepers = [], city = game.cities.getByTile(tile), least = city !== null && (0, guards_1.sendsFounders)(city, game) ? guards_1.GUARDS_TO_SETTLE : 1;
    let held = 0;
    for (const guard of [...(0, guards_1.guardsOn)(tile, player, game)].sort((a, b) => worth(b) - worth(a))) {
        if (keepers.length >= least && held >= threat) {
            break;
        }
        keepers.push(guard);
        held += guard.defence().value();
    }
    return keepers;
};
/** How strong all the enemies out near `tile` are: those in a city of their own are there to hold that. */
const threatNear = (tile, player, game) => (0, guards_1.threatsTo)(tile, player, game)
    .filter((unit) => game.cities.getByTile(unit.tile()) === null)
    .reduce((total, unit) => total + unit.attack().value(), 0);
const isFit = (unit, game) => {
    const [left, whole] = unit.hitPoints();
    return (0, exports.isSoldier)(unit) && left >= whole * exports.FIT;
};
/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
const canGo = (unit, game) => {
    if (!isFit(unit, game)) {
        return false;
    }
    if (game.cities.getByTile(unit.tile()) === null) {
        return true;
    }
    const [tile, player] = [unit.tile(), unit.player()], keepers = keepersOf(tile, player, game, threatNear(tile, player, game));
    return keepers.length > 0 && !keepers.includes(unit);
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
/** The soldiers of `player`'s on `tile` that could go on from it. */
const gatheredOn = (tile, player, game) => {
    const isInCity = game.cities.getByTile(tile) !== null, keepers = isInCity
        ? keepersOf(tile, player, game, threatNear(tile, player, game))
        : [];
    return isInCity && keepers.length === 0
        ? []
        : game.units
            .getByTile(tile)
            .filter((unit) => unit.player() === player &&
            !keepers.includes(unit) &&
            isFit(unit, game));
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
const isBattery = (unit) => (0, exports.isBatteryType)(unit.constructor);
exports.isBattery = isBattery;
/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;
/** Whether `target`'s walls still add much to its defence. */
const hasWalls = (target, game) => (0, defence_1.cityDefence)(target, true, game) > LOW_WALLS;
exports.hasWalls = hasWalls;
/**
 * Whether `soldiers` of `player`'s are as likely as `chance` to take `target` between them: with its walls down first, if
 *  `isBattered` and there's somebody with them to do it.
 */
const areEnough = (soldiers, target, player, game, chance, isBattered = false) => (0, assault_1.assaultOdds)(soldiers, (0, exports.holding)(target.tile(), player, game), target, isBattered && (0, exports.hasWalls)(target, game) && soldiers.some(exports.isBattery)
    ? 1 - LOW_WALLS / (0, defence_1.cityDefence)(target, true, game)
    : 0, game) >= chance;
exports.areEnough = areEnough;
/** Whether those gathered in camp are enough to set out. Each of them asks, and it's no small sum: no fewer than were too few this turn will do. */
const canSetOut = (siege, player, game) => {
    const turn = game.turn.value(), { judged, target, waits } = siege, soldiers = (0, exports.gatheredOn)(siege.camp.tile(), player, game);
    if (turn < waits ||
        !(0, exports.isOpen)(siege, player, game) ||
        ((judged === null || judged === void 0 ? void 0 : judged.turn) === turn && soldiers.length <= judged.soldiers) ||
        (soldiers.length < exports.FEWEST &&
            (0, exports.holding)(target.tile(), player, game).length > 0)) {
        return false;
    }
    const isEnough = (0, exports.areEnough)(soldiers, target, player, game, exports.LIKELY, true);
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
/** How many tiles `player`'s soldiers have to go to everywhere they can from the nearest of `starts`, and which that is. */
const waysFrom = (starts, player, game) => {
    const isOpenTo = passable(player, game), ways = new Map();
    starts.forEach((from) => ways.set(from instanceof City_1.default ? from.tile() : from, { from, way: 0 }));
    // A map is walked through to what's added as it goes.
    ways.forEach(({ from, way }, tile) => {
        if (way > 0 && !isOpenTo(tile)) {
            return;
        }
        tile
            .getNeighbours()
            .filter((next) => !ways.has(next) &&
            (isOpenTo(next) || game.cities.getByTile(next) !== null))
            .forEach((next) => ways.set(next, { from, way: way + 1 }));
    });
    return ways;
};
/**
 * Where beside `target` to gather, and how far it is there: on a hill or in a wood if there is one, and as near to `from`
 *  as may be, by the way there is to go.
 */
const outsideOf = (target, from, player, game) => {
    const ways = waysFrom([from], player, game), worth = (tile) => (game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => [TerrainFeatures_1.Hill, TerrainFeatures_1.Forest, TerrainFeatures_1.Jungle].some((Type) => feature instanceof Type))
        ? 2
        : 0) - ways.get(tile).way, [best] = target
        .tile()
        .getNeighbours()
        .filter((tile) => ways.has(tile) && (0, exports.isFree)(tile, player, game))
        .sort((a, b) => worth(b) - worth(a));
    return best === undefined ? null : [best, ways.get(best).way];
};
exports.outsideOf = outsideOf;
/** The cities it could go for, each with the city of its own to gather in, nearest first by the way there is to go. */
const targetsOf = (player, game) => {
    const quarry = quarryOf(player, game);
    if (quarry.size === 0) {
        return [];
    }
    const ways = waysFrom(game.cities.getByPlayer(player), player, game);
    return [...quarry]
        .flatMap((foe) => game.cities.getByPlayer(foe))
        .filter((city) => !city.destroyed() && (0, guards_1.knows)(player, city.tile(), game))
        .flatMap((city) => {
        const found = ways.get(city.tile());
        return found === undefined || found.way > exports.FARTHEST
            ? []
            : [{ city, ...found }];
    })
        .sort((a, b) => a.way - b.way)
        .map(({ city, from }) => [city, from]);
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
    const givenUp = (_b = last === null || last === void 0 ? void 0 : last.givenUp) !== null && _b !== void 0 ? _b : new WeakMap(), targets = targetsOf(player, game), isRested = ([city]) => { var _a; return turn - ((_a = givenUp.get(city)) !== null && _a !== void 0 ? _a : -Infinity) >= exports.REST; }, kept = targets.find(([city]) => city === (known === null || known === void 0 ? void 0 : known.target));
    // They've gathered long enough for what they're no match for.
    if (kept !== undefined &&
        known.outside === null &&
        turn - known.since >= exports.GATHERING) {
        givenUp.set(known.target, turn);
        known.since = turn;
    }
    const chosen = kept !== undefined && (isRested(kept) || known.outside !== null)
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
            halted: { at: '', since: turn },
            camp,
            expected: null,
            judged: null,
            left: turn,
            looked: null,
            open: null,
            outside: null,
            since: turn,
            stormed: null,
            strong: 0,
            target,
            waits: turn,
            way: 0,
        };
    // Founded or taken since, or the last one lost: it's nothing to those who are on their way.
    siege.camp = camp;
    // Only once there's a war can they be too few for it.
    if (!(0, exports.isOpen)(siege, player, game)) {
        siege.since = turn;
    }
    sieges.set(player, { siege, turn, givenUp });
    return siege;
};
exports.siegeOf = siegeOf;
/** Whether `unit` is for the siege its player is about: a soldier, on the same land, whom nobody else needs. */
const isForSiege = (unit, game) => {
    if (!(0, exports.isSoldier)(unit)) {
        return false;
    }
    const siege = (0, exports.siegeOf)(unit.player(), game);
    return (siege !== null &&
        (0, exports.walkableFrom)(siege.camp.tile(), unit.player(), game).has(unit.tile()) &&
        (0, exports.canGo)(unit, game));
};
exports.isForSiege = isForSiege;
/** All those gathered in camp set out for `outside`, `way` tiles off. */
const setOut = (siege, [outside, way], player, game) => {
    siege.army = new Set((0, exports.gatheredOn)(siege.camp.tile(), player, game));
    siege.strong = siege.army.size;
    siege.arrived = null;
    siege.halted = { at: '', since: game.turn.value() };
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
/** Whether nothing will come of it: none of them is left, or too few on the way, they can't get there, or they're too few now that they have. */
const isHopeless = (siege, game) => {
    const turn = game.turn.value(), { arrived, expected, left, open, stormed, way } = siege, army = (0, exports.armyOf)(siege, game), strong = army.length, at = army.map((unit) => `${unit.tile().x()},${unit.tile().y()}`).join(' ');
    if (at !== siege.halted.at) {
        siege.halted = { at, since: turn };
    }
    return (strong === 0 ||
        (arrived === null
            ? strong * 2 < siege.strong ||
                turn - siege.halted.since > exports.LINGER ||
                turn - left > exports.LINGER * 2 + 2 * way
            : open === null
                ? // Whoever got there is gone again, and the rest can't.
                    turn - left > exports.LINGER * 2 + 2 * way + exports.BATTERING + behind(siege)
                : turn - Math.max(open, stormed !== null && stormed !== void 0 ? stormed : open, expected !== null && expected !== void 0 ? expected : open) > exports.LINGER * 2));
};
exports.isHopeless = isHopeless;
/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
const isOpen = ({ target }, player, game) => foesOf(player, game).includes(target.player());
exports.isOpen = isOpen;
/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over, or more where those weren't enough. */
const soldiersWanted = (player, game) => {
    var _a, _b;
    const siege = (0, exports.siegeOf)(player, game);
    if (siege === null) {
        return 0;
    }
    const others = (0, exports.holding)(siege.target.tile(), player, game).length;
    return Math.max(exports.FEWEST + Math.ceil(others * 1.5), Math.min(((_b = (_a = siege.judged) === null || _a === void 0 ? void 0 : _a.soldiers) !== null && _b !== void 0 ? _b : 0) + 2, exports.FEWEST + others * 4));
};
exports.soldiersWanted = soldiersWanted;
/** The kinds of those it has that could walk there, hurt or not, or is training, one for each. */
const kindsOf = (player, game) => {
    const siege = (0, exports.siegeOf)(player, game), walks = siege && (0, exports.walkableFrom)(siege.camp.tile(), player, game), walksTo = (tile) => walks === null || walks.has(tile);
    return [
        ...game.units
            .getByPlayer(player)
            .filter((unit) => (0, exports.isSoldier)(unit) &&
            walksTo(unit.tile()) &&
            (game.cities.getByTile(unit.tile()) === null ||
                !keepersOf(unit.tile(), player, game).includes(unit)))
            .map((unit) => unit.constructor),
        ...game.cities
            .getByPlayer(player)
            .filter((city) => walksTo(city.tile()))
            .map((city) => { var _a; return (_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item(); })
            .filter((Item) => typeof Item === 'function' &&
            Object.prototype.isPrototypeOf.call(Unit_1.default, Item) &&
            (0, exports.isSoldierType)(Item)),
    ];
};
/** And how many it has. */
const soldiersOf = (player, game) => kindsOf(player, game).length;
exports.soldiersOf = soldiersOf;
/** Whether `UnitType` brings walls down. */
const isBatteryType = (UnitType) => { var _a, _b; return ((_b = (_a = (0, unitTable_1.unitEntry)(UnitType)) === null || _a === void 0 ? void 0 : _a.bombardRate) !== null && _b !== void 0 ? _b : 0) > 0; };
exports.isBatteryType = isBatteryType;
/** How many siege engines there are to be for each of the soldiers it wants. */
const ENGINES = 1 / 4;
/** Whether those it has are short of what brings walls down, and what wears down many at once. */
const wantsEngines = (player, game) => {
    const siege = (0, exports.siegeOf)(player, game);
    return (siege !== null &&
        ((0, exports.hasWalls)(siege.target, game) ||
            (0, exports.holding)(siege.target.tile(), player, game).length > 1) &&
        kindsOf(player, game).filter(exports.isBatteryType).length <
            Math.ceil((0, exports.soldiersWanted)(player, game) * ENGINES));
};
exports.wantsEngines = wantsEngines;
//# sourceMappingURL=sieges.js.map