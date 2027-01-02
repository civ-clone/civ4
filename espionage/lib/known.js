"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.citiesInSight = exports.knows = exports.neededFor = void 0;
const cost_1 = require("./cost");
const espionage_1 = require("../../tables/espionage");
const points_1 = require("./points");
const isOfCity = (knowledge) => espionage_1.espionage.find(({ key }) => key === knowledge).targetsCity === true;
/** What `player` has to have gathered against `on` to know that, of `city` where it's of a city: more, the more's gathered against them in turn. */
const neededFor = (knowledge, player, on, city, game) => {
    var _a;
    const entry = espionage_1.espionage.find(({ key }) => key === knowledge), tile = (_a = (isOfCity(knowledge) ? city : game.cities.getByPlayer(on)[0])) === null || _a === void 0 ? void 0 : _a.tile();
    return tile === undefined
        ? null
        : (0, cost_1.priceAt)(entry, player, on, tile, null, game)(Math.floor((entry.cost * (100 + (0, points_1.pointsAgainst)(on, player, game))) / 100));
};
exports.neededFor = neededFor;
/** Whether `player` knows that of `on`, or of `city` of theirs. */
const knows = (knowledge, player, on, game, city = null) => {
    const needed = (0, points_1.pointsAgainst)(player, on, game) > 0
        ? (0, exports.neededFor)(knowledge, player, on, city, game)
        : null;
    return needed !== null && (0, cost_1.canAfford)(player, on, needed, game);
};
exports.knows = knows;
/** Everybody else's cities that `player` can see into the streets of. */
const citiesInSight = (player, game) => (0, points_1.rivalsOf)(player, game)
    .filter((rival) => (0, points_1.pointsAgainst)(player, rival, game) > 0)
    .flatMap((rival) => game.cities
    .getByPlayer(rival)
    .filter((city) => (0, exports.knows)('CityVisibility', player, rival, game, city)));
exports.citiesInSight = citiesInSight;
//# sourceMappingURL=known.js.map