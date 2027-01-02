"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayGoOn = exports.chanceOf = exports.sceneFor = exports.isSomewhere = exports.oneOf = void 0;
const causes_1 = require("../../city/lib/causes");
const buildings_1 = require("../../buildings/lib/buildings");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../../improvements/improvementTable");
const religions_1 = require("../../religion/lib/religions");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const Yields_1 = require("../../city/Yields");
const advanceTable_1 = require("../../science/advanceTable");
const apart_1 = require("../../world/lib/apart");
const enemies_1 = require("../../diplomacy/lib/enemies");
const civics_1 = require("../../civics/lib/civics");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const currentWorld_1 = require("../../world/lib/currentWorld");
const canHave_1 = require("../../improvements/lib/canHave");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const health_1 = require("../../health/lib/health");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const onTile_1 = require("../../world/lib/onTile");
const mood_1 = require("../../happiness/lib/mood");
const terrainTable_1 = require("../../world/terrainTable");
const unitTable_1 = require("../../unit/unitTable");
// How the original has it, so that as many of each happen, and to whom they would.
const oneOf = (all, game) => { var _a; return (_a = all[Math.floor(game.rng() * all.length)]) !== null && _a !== void 0 ? _a : null; };
exports.oneOf = oneOf;
/** Those of `all` that `valueOf` says are worth the most, leaving out those it says nothing of. */
const bestOf = (all, valueOf) => {
    const valued = all
        .map((each) => [each, valueOf(each)])
        .filter((each) => each[1] !== null), most = Math.max(...valued.map(([, value]) => value));
    return valued.filter(([, value]) => value === most).map(([each]) => each);
};
const nearest = (to, cities) => {
    var _a;
    return (_a = [...cities].sort((one, other) => (0, apart_1.apart)(to, one.tile()).distance - (0, apart_1.apart)(to, other.tile()).distance)[0]) !== null && _a !== void 0 ? _a : null;
};
const sizeOf = (city, game) => game.cityGrowth.getByCity(city).size();
// What the original numbers the lie of the land as.
const lies = [
    (tile) => (0, onTile_1.isPeak)(tile),
    (tile, game) => tile.isLand() && (0, onTile_1.isHill)(tile, game.terrainFeatures),
    (tile, game) => tile.isLand() && !(0, onTile_1.isPeak)(tile) && !(0, onTile_1.isHill)(tile, game.terrainFeatures),
    (tile) => tile.isWater(),
];
/** Whether `event` happens somewhere in particular. */
const isSomewhere = (event) => {
    var _a;
    return ((_a = event.numPlotsRequired) !== null && _a !== void 0 ? _a : 0) > 0 &&
        (event.plotType !== undefined ||
            [
                event.featuresRequired,
                event.terrainsRequired,
                event.improvementsRequired,
                event.bonusesRequired,
                event.routesRequired,
            ].some((required) => required !== undefined) ||
            (event.unitsOnPlot === true && event.unitsRequired !== undefined));
};
exports.isSomewhere = isSomewhere;
/** What `unit` counts for in who an event happens to, where it could, or nothing. */
const unitValue = (unit, event, from) => {
    var _a, _b;
    const { numUnits = 0, unitDamagedWeight = 0, unitDistanceWeight = 0 } = event;
    return numUnits <= 0 ||
        unit.destroyed() ||
        (event.unitsRequired !== undefined &&
            !event.unitsRequired.includes((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.class) !== null && _b !== void 0 ? _b : '')) ||
        (unitDamagedWeight > 0 && unit.damage() === 0)
        ? null
        : unit.damage() * unitDamagedWeight +
            (from === null
                ? 0
                : (0, apart_1.apart)(unit.tile(), from).distance * unitDistanceWeight);
};
const mayHappenOn = (tile, event, player, game) => {
    const has = (required, there) => required === undefined ||
        there().some((key) => key !== undefined && required.includes(key)), built = () => game.tileImprovements.getByTile(tile);
    return ((!event.ownPlot || (0, TileOwner_1.holderOf)(tile) === player) &&
        (event.plotType === undefined || lies[event.plotType](tile, game)) &&
        has(event.terrainsRequired, () => { var _a; return [(_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.key]; }) &&
        has(event.featuresRequired, () => { var _a; return [(_a = (0, canHave_1.growingOn)(game, tile)) === null || _a === void 0 ? void 0 : _a.key]; }) &&
        has(event.improvementsRequired, () => built().map((each) => { var _a; return (_a = (0, improvementTable_1.knownImprovement)(each)) === null || _a === void 0 ? void 0 : _a.entry.key; })) &&
        has(event.bonusesRequired, () => {
            var _a;
            return [
                (_a = (event.ownPlot
                    ? (0, resourceOn_1.resourceKnownTo)(tile, player, game)
                    : (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures))) === null || _a === void 0 ? void 0 : _a.entry.key,
            ];
        }) &&
        (event.routesRequired === undefined ||
            (game.cities.getByTile(tile) === null &&
                has(event.routesRequired, () => built().map((each) => { var _a; return (_a = (0, improvementTable_1.knownRoute)(each)) === null || _a === void 0 ? void 0 : _a.entry.key; })))) &&
        (!event.unitsOnPlot ||
            game.units
                .getByTile(tile)
                .some((unit) => unit.player() === player && unitValue(unit, event, tile) !== null)));
};
/** What `city` counts for in where an event happens, where it could, or nothing. */
const cityValue = (city, event, game) => {
    const { angry = 0, buildingsRequired, cityFoodWeight = 0, maxPopulation, minPopulation = 0, numBuildings = 0, numReligions = 0, religionsRequired, stateReligion, unhealthy = 0, } = event, size = sizeOf(city, game), religions = (0, religions_1.religionsIn)(city, game), food = game.cityGrowth.getByCity(city).progress().value(), 
    // Above nothing it has to want for so much at least, and below it to have as much to spare.
    wants = (amount, spare) => amount === 0 || (amount > 0 ? -spare() >= amount : spare() >= -amount);
    return (numBuildings > 0 &&
        buildingsRequired !== undefined &&
        !(0, buildings_1.buildingsIn)(city, game).some(({ kind }) => buildingsRequired.includes(kind.key))) ||
        religions.length < numReligions ||
        (numReligions > 0 &&
            religionsRequired !== undefined &&
            !religions.some((known) => religionsRequired.includes(known.entry.key) &&
                (!stateReligion || known === (0, religions_1.stateReligionOf)(city.player(), game)))) ||
        size < minPopulation ||
        size > (maxPopulation !== null && maxPopulation !== void 0 ? maxPopulation : Infinity) ||
        (cityFoodWeight > 0 && food === 0) ||
        !wants(angry, () => (0, causes_1.added)((0, mood_1.moodOf)(city, game))) ||
        !wants(unhealthy, () => (0, causes_1.added)((0, health_1.healthOf)(city, game)))
        ? null
        : food * cityFoodWeight;
};
const cityFor = (player, event, game) => (0, exports.oneOf)(bestOf(game.cities.getByPlayer(player), (city) => cityValue(city, event, game)), game);
/** Whether `player` as a whole has what an event that doesn't happen to one city needs of them. */
const hasEnough = (player, event, game) => {
    var _a, _b, _c, _d;
    const cities = game.cities.getByPlayer(player), people = cities.reduce((total, city) => total + sizeOf(city, game), 0), religions = new Set(cities.flatMap((city) => (0, religions_1.religionsIn)(city, game).map(({ entry }) => entry.key)));
    return ((event.buildingsRequired === undefined ||
        buildingCount(player, event, game) >= ((_a = event.numBuildings) !== null && _a !== void 0 ? _a : 0)) &&
        (event.religionsRequired === undefined
            ? religions.size
            : event.religionsRequired.filter((key) => religions.has(key)).length) >=
            ((_b = event.numReligions) !== null && _b !== void 0 ? _b : 0) &&
        people >= ((_c = event.minPopulation) !== null && _c !== void 0 ? _c : 0) &&
        people <= ((_d = event.maxPopulation) !== null && _d !== void 0 ? _d : Infinity));
};
const buildingCount = (player, { buildingsRequired = [] }, game) => buildingsRequired.reduce((total, key) => total + (0, buildings_1.countOf)(player, key, game), 0);
/** How much of `player`'s land is beside `other`'s. */
const sharedBorder = (player, other, game) => game.cities
    .getByPlayer(player)
    .flatMap((city) => { var _a; return (_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : []; })
    .filter((tile) => tile.isLand() &&
    tile.getNeighbours().some((beside) => (0, TileOwner_1.holderOf)(beside) === other)).length;
/** Whether an event that happens to `player` could be to do with `other`. */
const mayInvolve = (other, player, event, religion, game) => {
    var _a, _b;
    return other !== player &&
        (0, hasMet_1.hasMet)(other, player, game) &&
        (0, enemies_1.areEnemies)(other, player, game) === ((_a = event.otherPlayerWar) !== null && _a !== void 0 ? _a : false) &&
        (event.otherPlayerHasTech === undefined ||
            game.playerResearch
                .getByPlayer(other)
                .completed((0, advanceTable_1.advanceOf)(event.otherPlayerHasTech))) &&
        (event.otherPlayerShareBorders === undefined ||
            sharedBorder(other, player, game) >= event.otherPlayerShareBorders) &&
        (!event.otherPlayerHasReligion ||
            religion === null ||
            (event.stateReligion
                ? ((_b = (0, religions_1.stateReligionOf)(other, game)) === null || _b === void 0 ? void 0 : _b.entry.key) === religion
                : game.cities
                    .getByPlayer(other)
                    .some((city) => (0, religions_1.religionsIn)(city, game).some(({ entry }) => entry.key === religion))));
};
/** The religion an event is about: that of `player`'s state, or any they have, in `city` where it's there that it happens. */
const religionFor = (player, city, event, game) => {
    var _a, _b;
    const there = new Set((city === null ? game.cities.getByPlayer(player) : [city]).flatMap((each) => (0, religions_1.religionsIn)(each, game)));
    return ((_b = (_a = (0, exports.oneOf)([...there].filter((known) => {
        var _a, _b;
        return ((_b = (_a = event.religionsRequired) === null || _a === void 0 ? void 0 : _a.includes(known.entry.key)) !== null && _b !== void 0 ? _b : true) &&
            (!event.stateReligion || known === (0, religions_1.stateReligionOf)(player, game));
    }), game)) === null || _a === void 0 ? void 0 : _a.entry.key) !== null && _b !== void 0 ? _b : null);
};
/** Where `event` could happen to `player` and what it would be about, or nothing where it couldn't. */
const sceneFor = (player, event, game) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    const scene = {
        building: null,
        city: event.pickCity ? cityFor(player, event, game) : null,
        other: null,
        otherCity: null,
        religion: null,
        tile: null,
        unit: null,
    }, needs = (...found) => found.every((each) => each !== null);
    if (event.pickCity ? !needs(scene.city) : !hasEnough(player, event, game)) {
        return null;
    }
    if ((0, exports.isSomewhere)(event)) {
        const tiles = scene.city === null
            ? // Theirs are all their cities', or as much as anybody else's anywhere.
                event.ownPlot
                    ? game.cities
                        .getByPlayer(player)
                        .flatMap((city) => { var _a; return (_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : []; })
                    : (_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []
            : scene.city
                .tiles()
                .entries()
                .filter((tile) => tile !== scene.city.tile());
        scene.tile = (0, exports.oneOf)(tiles.filter((tile) => mayHappenOn(tile, event, player, game)), game);
        if (!needs(scene.tile)) {
            return null;
        }
        (_c = scene.city) !== null && _c !== void 0 ? _c : (scene.city = nearest(scene.tile, game.cities.getByPlayer(player)));
    }
    if (event.pickReligion) {
        scene.religion = religionFor(player, scene.city, event, game);
        if (!needs(scene.religion)) {
            return null;
        }
    }
    if (((_d = event.numBuildings) !== null && _d !== void 0 ? _d : 0) > 0 && scene.city !== null) {
        scene.building =
            (_f = (_e = (0, exports.oneOf)((0, buildings_1.buildingsIn)(scene.city, game).filter(({ kind }) => { var _a; return (_a = event.buildingsRequired) === null || _a === void 0 ? void 0 : _a.includes(kind.key); }), game)) === null || _e === void 0 ? void 0 : _e.kind.key) !== null && _f !== void 0 ? _f : null;
        if (!needs(scene.building)) {
            return null;
        }
    }
    if (((_g = event.numUnits) !== null && _g !== void 0 ? _g : 0) > 0) {
        const from = (_k = (_h = scene.tile) !== null && _h !== void 0 ? _h : (_j = scene.city) === null || _j === void 0 ? void 0 : _j.tile()) !== null && _k !== void 0 ? _k : null;
        scene.unit = (0, exports.oneOf)(bestOf([...game.units.getByPlayer(player)].filter((unit) => !event.unitsOnPlot || mayHappenOn(unit.tile(), event, player, game)), (unit) => unitValue(unit, event, from)), game);
        if (!needs(scene.unit)) {
            return null;
        }
    }
    (_l = scene.tile) !== null && _l !== void 0 ? _l : (scene.tile = (_q = (_o = (_m = scene.city) === null || _m === void 0 ? void 0 : _m.tile()) !== null && _o !== void 0 ? _o : (_p = scene.unit) === null || _p === void 0 ? void 0 : _p.tile()) !== null && _q !== void 0 ? _q : null);
    if (event.numBuildingsGlobal !== undefined &&
        (0, civilizations_1.civilizations)(game.players.entries(), game.rules).reduce((total, each) => total + buildingCount(each, event, game), 0) < event.numBuildingsGlobal) {
        return null;
    }
    if (event.pickPlayer) {
        const involved = (0, exports.oneOf)((0, civilizations_1.civilizations)(game.players.entries(), game.rules)
            .filter((other) => mayInvolve(other, player, event, scene.religion, game))
            .map((other) => [
            other,
            !event.pickOtherPlayerCity
                ? null
                : scene.city !== null
                    ? nearest(scene.city.tile(), game.cities.getByPlayer(other))
                    : cityFor(other, event, game),
        ])
            .filter(([, city]) => !event.pickOtherPlayerCity || city !== null), game);
        if (involved === null) {
            return null;
        }
        [scene.other, scene.otherCity] = involved;
    }
    return scene;
};
exports.sceneFor = sceneFor;
/** Whether `event` is one that could come up for `player` as they are, before anything's known of where. */
const couldCome = (player, event, game) => {
    var _a, _b, _c, _d;
    const research = game.playerResearch.getByPlayer(player), knows = (key) => research.completed((0, advanceTable_1.advanceOf)(key));
    return (!((_a = event.obsoleteTechs) !== null && _a !== void 0 ? _a : []).some(knows) &&
        ((_c = (_b = event.orPrereqs) === null || _b === void 0 ? void 0 : _b.some(knows)) !== null && _c !== void 0 ? _c : true) &&
        ((_d = event.andPrereqs) !== null && _d !== void 0 ? _d : []).every(knows) &&
        (event.civic === undefined ||
            (0, civics_1.civicsOf)(player, game).some(({ key }) => key === event.civic)) &&
        (event.minTreasury === undefined ||
            game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).value() >=
                event.minTreasury) &&
        (!event.singlePlayer ||
            game.players.filter((each) => (0, isHuman_1.default)(each, game.clients)).length < 2));
};
/** How likely `event` is to be what happens to `player`, beside the others that could: 0 if it can't. */
const chanceOf = (player, event, game) => {
    var _a, _b;
    return ((_a = event.weight) !== null && _a !== void 0 ? _a : 0) <= 0 || !couldCome(player, event, game)
        ? 0
        : event.weight *
            (event.probabilityBuildingMultiply && ((_b = event.numBuildings) !== null && _b !== void 0 ? _b : 0) > 0
                ? buildingCount(player, event, game)
                : 1);
};
exports.chanceOf = chanceOf;
/** Whether `event` may go on happening to `player` in `city`. */
const mayGoOn = (player, event, city, game) => couldCome(player, event, game) &&
    (city === null ||
        (!city.destroyed() &&
            city.player() === player &&
            cityValue(city, event, game) !== null));
exports.mayGoOn = mayGoOn;
//# sourceMappingURL=scene.js.map