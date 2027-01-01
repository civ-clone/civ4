"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CultureInCity_1 = require("../../CultureInCity");
const cityCulture_1 = require("../../lib/cityCulture");
const redraw_1 = require("../../lib/redraw");
const putToWork_1 = require("../../lib/putToWork");
const sendHome_1 = require("../../lib/sendHome");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const CityTemper_1 = require("../../CityTemper");
const CultureOnTile_1 = require("../../CultureOnTile");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
const defines_1 = require("../../../tables/defines");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const territory_1 = require("@civ-clone/base-territory/territory");
/** What becomes of a city's culture and borders as it's founded, taken, given away or lost. */
const getRules = (game) => {
    // Everybody keeps the culture they have there, whoever holds it. What its people have risen for is over with.
    const handOver = (city, player, loser) => {
        const store = game.extension(CultureStore_1.cultureStores).forCity(city), others = game.extension(CultureInCity_1.cultureInCities), theirs = others.forPlayer(city, loser), ours = others.forPlayer(city, player), had = ours.culture();
        theirs.setCulture(store.value());
        ours.setCulture(0);
        store.add(had - store.value());
        [theirs, ours].forEach((entry) => entry.setWasTheirs());
        others.getByCity(city).forEach((entry) => entry.setRevolts(0));
        const temper = game.extension(CityTemper_1.cityTempers).forCity(city);
        temper.setCulturedBy(player);
        temper.note(game.cityGrowth.getByCity(city).size());
    }, 
    // However somebody came by a city, a little of their culture is felt there from the first.
    begin = (city, player) => {
        const tiles = game.extension(CultureOnTile_1.cultureOnTiles);
        tiles.atLeast(city.tile(), player, defines_1.defines.FREE_CITY_CULTURE);
        city
            .tile()
            .getNeighbours()
            .forEach((tile) => tiles.atLeast(tile, player, defines_1.defines.FREE_CITY_ADJACENT_CULTURE));
    }, settle = (city) => {
        (0, redraw_1.redraw)(game, { taken: city });
        (0, territory_1.tellOfTiles)(game, city);
        (0, putToWork_1.putToWork)(city, game);
        (0, sendHome_1.sendHome)(game);
    };
    return [
        // First, before its citizen is given a tile to work, which has to be one of its own.
        new Created_1.default('civ4-culture:city/created/borders', new Priorities_1.High(), new Effect_1.default((city) => {
            game.extension(CityTemper_1.cityTempers).forCity(city);
            begin(city, city.player());
            (0, redraw_1.redraw)(game, { founded: city });
        })),
        new Destroyed_1.default('civ4-culture:city/destroyed/borders', new Effect_1.default((city) => {
            const others = game.extension(CultureInCity_1.cultureInCities), tempers = game.extension(CityTemper_1.cityTempers), temper = tempers.getByCity(city);
            others.unregister(...others.getByCity(city).slice());
            if (temper !== null) {
                tempers.unregister(temper);
            }
            (0, redraw_1.redraw)(game);
            // Somebody's guest can't stay beside those who razed it: nobody could get at either for the other.
            const there = game.units
                .getByTile(city.tile())
                .filter((unit) => !unit.destroyed()), guests = there.filter((unit) => unit.player() !== city.player());
            if (guests.length < there.length) {
                (0, sendHome_1.turnOut)(guests, game);
            }
        })),
        // Before all else that goes by whose it has been.
        new Captured_1.default('civ4-culture:city/captured/hand-over', new Priority_1.default(500), new Effect_1.default((city, player, loser) => {
            cityCulture_1.losing.set(city, loser);
            handOver(city, player, loser);
            begin(city, player);
            game.extension(CityTemper_1.cityTempers).forCity(city).setUnrest(0);
        })),
        // Once it's the size it's left at. Nobody who came over by themselves is sorry for it, nor those it's most theirs to.
        new Captured_1.default('civ4-culture:city/captured/unrest', new Priorities_1.Low(), new Effect_1.default((city, player, loser, cause = null) => {
            const share = (0, cityCulture_1.shareOf)(city, player, game);
            cityCulture_1.losing.delete(city);
            if (city.destroyed()) {
                return;
            }
            if (!(0, Revolt_1.isRevolt)(cause) &&
                share < defines_1.defines.OCCUPATION_CULTURE_PERCENT_THRESHOLD) {
                game
                    .extension(CityTemper_1.cityTempers)
                    .forCity(city)
                    .setUnrest(Math.floor(((defines_1.defines.BASE_OCCUPATION_TURNS +
                    Math.floor((game.cityGrowth.getByCity(city).size() *
                        defines_1.defines.OCCUPATION_TURNS_POPULATION_PERCENT) /
                        100)) *
                    (100 - share)) /
                    100));
            }
            settle(city);
        })),
        new Transferred_1.default('civ4-culture:city/transferred/hand-over', new Priorities_1.High(), new Effect_1.default((city, player, loser) => {
            handOver(city, player, loser);
            // What was felt of them close by is given up with it.
            [city.tile(), ...city.tile().getNeighbours()].forEach((tile) => game.extension(CultureOnTile_1.cultureOnTiles).set(tile, loser, 0));
            begin(city, player);
            // Nor is anybody sorry to be back with those they're most like.
            cityCulture_1.losing.set(city, loser);
            if ((0, cityCulture_1.mostCulturedIn)(city, game) === player) {
                game.extension(CityTemper_1.cityTempers).forCity(city).setUnrest(0);
            }
            cityCulture_1.losing.delete(city);
            settle(city);
            (0, sendHome_1.turnOut)(game.units
                .getByTile(city.tile())
                .filter((unit) => unit.player() === loser), game);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=changes.js.map