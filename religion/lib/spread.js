"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayComeTo = exports.spreadChance = exports.mayTakeHold = exports.giveReligion = void 0;
const religionTable_1 = require("../religionTable");
const religions_1 = require("./religions");
const apart_1 = require("../../world/lib/apart");
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const currentWorld_1 = require("../../world/lib/currentWorld");
const defines_1 = require("../../tables/defines");
const maintenance_1 = require("../../treasury/lib/maintenance");
const civics_1 = require("../../civics/lib/civics");
const network_1 = require("../../network/lib/network");
const settle_1 = require("../../happiness/lib/settle");
const buildings_1 = require("../../buildings/lib/buildings");
/** `known` comes to `city`, which has it from then on. */
const giveReligion = (city, known, game) => {
    const founded = (0, religions_1.foundedAs)(known, game);
    if (founded === null || (0, religions_1.religionsIn)(city, game).includes(known)) {
        return;
    }
    // There's no more or less of it than that it's there.
    game.extension(CityPressure_1.cityPressures).add(city, founded, 1);
    (0, settle_1.settle)(city, game);
    game.engine.emit('religion:spread', city, founded);
};
exports.giveReligion = giveReligion;
/** Whether `known` may come to `city`: under some civics only the state's own does. */
const mayTakeHold = (city, known, game) => (0, religions_1.stateReligionOf)(city.player(), game) === known ||
    !(0, civics_1.hasCivic)(city.player(), ({ noNonStateReligionSpread }) => noNonStateReligionSpread, game);
exports.mayTakeHold = mayTakeHold;
/** Whether `city` and `other` trade by either one's ways. */
const areJoined = (city, other, game) => [city.player(), other.player()].some((player) => {
    const group = (0, network_1.networkOf)(game).groupAt(player, city.tile());
    return (group !== null && group === (0, network_1.networkOf)(game).groupAt(player, other.tile()));
});
/** How likely `known` is to come to `city` by itself this turn, out of a thousand: by the nearest it's spread from. */
const spreadChance = (city, known, game) => {
    const world = (0, currentWorld_1.currentWorld)(game.landMasses);
    if ((0, religions_1.foundedAs)(known, game) === null || world === null) {
        return 0;
    }
    return game.cities
        .filter((other) => other !== city && !other.destroyed())
        .map((other) => ({
        influence: (0, religions_1.influenceOf)(other, known, (0, buildings_1.workingIn)(other, game).map(({ entry }) => entry), game),
        other,
    }))
        .filter(({ influence, other }) => influence > 0 && areJoined(city, other, game))
        .reduce((most, { influence, other }) => Math.max(most, Math.floor((influence * known.entry.spreadFactor) /
        Math.max(1, Math.floor((defines_1.defines.RELIGION_SPREAD_DISTANCE_DIVISOR *
            (0, apart_1.apart)(city.tile(), other.tile()).distance) /
            (0, maintenance_1.furthestApart)(world)) - 5))), 0);
};
exports.spreadChance = spreadChance;
/** A turn in which a religion may come by itself to `city`: only to one that has none. */
const mayComeTo = (city, game) => {
    if ((0, religions_1.religionsIn)(city, game).length > 0) {
        return;
    }
    const known = religionTable_1.religionTable.find((each) => (0, religions_1.foundedAs)(each, game) !== null &&
        (0, exports.mayTakeHold)(city, each, game) &&
        Math.floor(game.rng() * defines_1.defines.RELIGION_SPREAD_RAND) <
            (0, exports.spreadChance)(city, each, game));
    if (known !== undefined) {
        (0, exports.giveReligion)(city, known, game);
    }
};
exports.mayComeTo = mayComeTo;
//# sourceMappingURL=spread.js.map