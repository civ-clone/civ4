"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../lib/buildings");
const build_1 = require("./build");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const capital_1 = require("../../lib/capital");
const BuiltBy_1 = require("../../../culture/BuiltBy");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const buildingTable_1 = require("../../buildingTable");
const cityCulture_1 = require("../../../culture/lib/cityCulture");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
/**
 * What's left of a city's buildings once it's somebody else's. Each that can outlast it has its own chance to, which a
 *  city that isn't simply `conquered` doesn't put them to. What's for culture is lost if the city was `taken`, rather than
 *  given, and a national wonder if it was conquered. Those left become their new owner's own versions, whoever built them.
 */
const handOver = (city, player, { conquered, taken }, game) => {
    const builders = game.extension(BuiltBy_1.builtBys);
    (0, capitalChanged_1.whileCapturing)(city, () => game.cityImprovements
        .getByCity(city)
        .slice()
        .forEach((standing) => {
        var _a;
        const known = (0, buildingTable_1.knownBuilding)(standing);
        if (known === null) {
            return;
        }
        const { entry, kind, limit } = known, version = limit === 'world' ? known : (0, buildings_1.versionFor)(player, kind), stays = version !== null &&
            !(taken && entry.neverCapture) &&
            !entry.capital &&
            (0, build_1.isValidSite)(version, city.tile(), game) &&
            // The city is its new owner's by now, and this is the one.
            !(limit === 'nation' && (0, buildings_1.countOf)(player, kind.key, game) > 1) &&
            (!conquered ||
                Math.floor(game.rng() * 100) < ((_a = entry.conquestProb) !== null && _a !== void 0 ? _a : 0));
        if (stays && version.building === known.building) {
            return;
        }
        const built = builders.getByBuilding(standing);
        standing.destroy();
        if (stays &&
            !(0, buildings_1.buildingsIn)(city, game).some((left) => left.building === version.building)) {
            const own = new version.building(city, game.rules);
            if (built !== null) {
                builders.record(own, built.player(), built.year());
            }
        }
    }));
};
const getRules = (game) => [
    new Captured_1.default('civ4-buildings:city/captured/buildings', new High_1.default(), new Effect_1.default((city, captor, loser, cause = null) => 
    // It's most theirs already, or it came of its own accord.
    handOver(city, captor, {
        conquered: !(0, Revolt_1.isRevolt)(cause) && (0, cityCulture_1.mostCulturedIn)(city, game) !== captor,
        taken: true,
    }, game))),
    new Transferred_1.default('civ4-buildings:city/transferred/buildings', new High_1.default(), new Effect_1.default((city, player) => handOver(city, player, { conquered: false, taken: false }, game))),
    // To whoever had none, it's their first.
    new Captured_1.default('civ4-buildings:city/captured/palace', new Low_1.default(), new Effect_1.default((city, captor) => (0, capital_1.default)(captor, game))),
    new Transferred_1.default('civ4-buildings:city/transferred/palace', new Low_1.default(), new Effect_1.default((city, player, loser) => [loser, player].forEach((each) => (0, capital_1.default)(each, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map