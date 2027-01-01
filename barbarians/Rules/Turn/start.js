"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const lands_1 = require("../../lib/lands");
const raiders_1 = require("../../lib/raiders");
const training_1 = require("../../../unit/lib/training");
const wildTile_1 = require("../../lib/wildTile");
const City_1 = require("@civ-clone/core-city/City");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const unitTable_1 = require("../../../unit/unitTable");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
const barbarianPlayer_1 = require("@civ-clone/base-barbarians/lib/barbarianPlayer");
const CanFoundCity_1 = require("@civ-clone/core-city/Rules/CanFoundCity");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const spawnUnits_1 = require("@civ-clone/base-barbarians/lib/spawnUnits");
const currentWorld_1 = require("../../../world/lib/currentWorld");
const defines_1 = require("../../../tables/defines");
const era_1 = require("../../../science/lib/era");
const eras_1 = require("../../../tables/eras");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const barbarians_1 = require("../../../unit/lib/barbarians");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const level_1 = require("../../../difficulty/level");
const startTiles_1 = require("../../../world/lib/startTiles");
const watched_1 = require("../../lib/watched");
/** The first turn there are any animals, counted from none gone by. */
const FIRST_ANIMALS = 5;
const unheld = ({ tiles }) => [...tiles].filter((tile) => (0, TileOwner_1.holderOf)(tile) === null).length;
/** What comes to live in each stretch there's room in for more of the barbarians' than it has, at most `share`th of them at once. */
const settle = ({ barbarians, stretches }, game, tilesEach, share, place) => stretches.forEach((stretch) => {
    var _a;
    const each = tilesEach(stretch);
    if (each <= 0) {
        return;
    }
    const room = Math.floor(unheld(stretch) / each) -
        game.units
            .getByPlayer(barbarians)
            .filter((unit) => !unit.destroyed() && stretch.tiles.has(unit.tile()))
            .length;
    if (room <= 0) {
        return;
    }
    for (let count = Math.floor(room / share) + 1; count > 0; count--) {
        const [known, tile] = (_a = place(stretch)) !== null && _a !== void 0 ? _a : [null, null];
        if (known !== null && tile !== null) {
            (0, spawnUnits_1.createUnit)(known.unit, barbarians, tile, game.rules);
        }
    }
});
const bringAnimals = (now, game) => {
    if (now.era.noAnimals ||
        now.cities < now.civilizations ||
        now.elapsed < FIRST_ANIMALS) {
        return;
    }
    settle(now, game, ({ isWater }) => (isWater ? 0 : now.level.unownedTilesPerGameAnimal), 5, (stretch) => {
        const tile = (0, wildTile_1.wildTile)(now.world, stretch, defines_1.defines.MIN_ANIMAL_STARTING_DISTANCE, now.watched, game);
        return tile && [(0, raiders_1.animalFor)(tile, game), tile];
    });
};
const bringRaiders = (now, game) => {
    var _a;
    settle(now, game, ({ isWater }) => isWater
        ? now.level.unownedWaterTilesPerBarbarianUnit
        : now.level.unownedTilesPerBarbarianUnit, 4, (stretch) => {
        const tile = (0, wildTile_1.wildTile)(now.world, stretch, defines_1.defines.MIN_BARBARIAN_STARTING_DISTANCE, now.watched, game, (each) => each.getNeighbours().some((beside) => beside.isLand()));
        return tile && [(0, raiders_1.raiderFor)(now.barbarians, stretch.isWater, game), tile];
    });
    // And the beasts go, one at a time.
    (_a = game.units.getByPlayer(now.barbarians).find(barbarians_1.isAnimal)) === null || _a === void 0 ? void 0 : _a.destroy();
};
/** Who guards a city the barbarians have founded: the best they have for that, or for anything. */
const guardOf = (city, game) => {
    var _a, _b;
    const able = unitTable_1.unitTable.filter((known) => known.entry.domain === 'Land' &&
        (0, training_1.isTrained)(known) &&
        (0, training_1.hasWhatItTakes)(known, city, game)), bestAt = (kind) => {
        var _a;
        return (_a = able
            .filter(({ entry }) => { var _a; return (_a = entry.unitAIs) === null || _a === void 0 ? void 0 : _a[kind]; })
            .map((known) => {
            var _a, _b;
            return [
                known,
                ((_a = known.entry.combat) !== null && _a !== void 0 ? _a : 0) * (100 + ((_b = known.entry.cityDefense) !== null && _b !== void 0 ? _b : 0)),
            ];
        })
            .sort(([, one], [, other]) => other - one)[0]) === null || _a === void 0 ? void 0 : _a[0];
    };
    return (_b = (_a = bestAt('CityDefense')) !== null && _a !== void 0 ? _a : bestAt('Attack')) !== null && _b !== void 0 ? _b : null;
};
/** The barbarians found a city now and then, once there are two for each civilization, where nobody's looking. */
const foundCity = (now, game) => {
    const { barbarianCityCreationProb, barbarianCityCreationTurnsElapsed, barbarianDefenders, unownedTilesPerBarbarianCity, } = now.level;
    if (now.era.noBarbCities ||
        unownedTilesPerBarbarianCity <= 0 ||
        now.cities < now.civilizations * 2 ||
        now.elapsed < barbarianCityCreationTurnsElapsed ||
        Math.floor(game.rng() * 100) >= barbarianCityCreationProb) {
        return;
    }
    const wanted = Math.floor((now.cities * 5 * barbarianCityCreationProb) / 100), have = game.cities.getByPlayer(now.barbarians).length, 
    // Keener the fewer they have.
    keen = have < wanted ? 100 + Math.floor((300 * (wanted - have)) / wanted) : 100, [site] = now.stretches
        .filter(({ isWater }) => !isWater)
        .flatMap((stretch) => {
        const there = game.cities.filter((city) => !city.destroyed() && stretch.tiles.has(city.tile())), theirs = there.filter((city) => (0, isBarbarian_1.default)(city.player())).length, free = unheld(stretch), room = free *
            (theirs === there.length ? 3 : 1) *
            (stretch.tiles.size < Math.floor(unownedTilesPerBarbarianCity / 3)
                ? keen / 100
                : 1);
        return theirs >= Math.floor(room / unownedTilesPerBarbarianCity)
            ? []
            : [...stretch.tiles]
                .filter((tile) => !now.watched.has(tile) &&
                game.rules
                    .process(CanFoundCity_1.default, tile, now.barbarians)
                    .every(Boolean))
                .map((tile) => [
                tile,
                (0, startTiles_1.siteWorth)(tile, game) *
                    (keen > 100 ? stretch.tiles.size - free : 1),
            ]);
    })
        // Of those as good as each other, any.
        .map(([tile, worth]) => [tile, worth + game.rng() * 50])
        .sort(([, one], [, other]) => other - one)
        .filter(([tile]) => !(0, wildTile_1.isNearAnybody)(tile, defines_1.defines.MIN_BARBARIAN_CITY_STARTING_DISTANCE, game));
    if (site === undefined) {
        return;
    }
    const [tile] = site, city = new City_1.default(now.barbarians, tile, now.barbarians.civilization().getCityName(), game.rules), guard = guardOf(city, game), village = game.goodyHuts.getByTile(tile);
    // Nobody's left in what was there before.
    if (village !== null) {
        game.goodyHuts.unregister(village);
    }
    for (let count = 0; guard !== null && count < barbarianDefenders; count++) {
        (0, spawnUnits_1.createUnit)(guard.unit, now.barbarians, tile, game.rules);
    }
};
/**
 * The land nobody has is never empty. Beasts live there at first, and once the civilizations have spread a little and some
 *  time's gone by the barbarians come in their place, by land and by sea, and found cities of their own.
 */
const getRules = (game) => [
    new Start_1.default('civ4-barbarians:turn/start', new Effect_1.default(() => {
        const world = (0, currentWorld_1.currentWorld)(game.landMasses), all = (0, civilizations_1.default)(game.players.entries(), game.rules);
        if (world === null || all.length === 0) {
            return;
        }
        const // There from the start, as they learn what others do.
        barbarians = (0, barbarianPlayer_1.barbarianPlayer)(game, world), now = {
            barbarians,
            cities: game.cities.filter((city) => !city.destroyed() && !(0, isBarbarian_1.default)(city.player())).length,
            civilizations: all.length,
            // This all comes at the end of a turn, and only then is that one counted.
            elapsed: Math.max(0, game.turn.value() - 2),
            // That of them all together.
            era: eras_1.eras[Math.floor([...all, barbarians].reduce((total, player) => total + (0, era_1.eraIndex)(game.playerResearch.getByPlayer(player)), 0) /
                (all.length + 1))],
            level: (0, level_1.levelNumbers)(game.difficulty),
            stretches: (0, lands_1.stretchesOf)(world, game),
            watched: (0, watched_1.watchedTiles)(game),
            world,
        };
        foundCity(now, game);
        if (now.era.noBarbUnits ||
            now.cities < Math.floor((now.civilizations * 3) / 2) ||
            now.elapsed < now.level.barbarianCreationTurnsElapsed) {
            bringAnimals(now, game);
        }
        else {
            bringRaiders(now, game);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map