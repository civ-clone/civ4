"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../lib/buildings");
const build_1 = require("./build");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const capital_1 = require("../../lib/capital");
const buildingTable_1 = require("../../buildingTable");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
/**
 * What's left of a city's buildings once it's taken. Each that can outlast it has its own chance to, which a city won
 *  back doesn't put them to; what's for culture never does, and a national wonder only if it's won back. Those left
 *  become their new owner's own versions.
 */
const getRules = (game) => [
    new Captured_1.default('civ4-buildings:city/captured/buildings', new High_1.default(), new Effect_1.default((city, captor) => {
        const wonBack = city.originalPlayer() === captor;
        (0, capitalChanged_1.whileCapturing)(city, () => game.cityImprovements
            .getByCity(city)
            .slice()
            .forEach((standing) => {
            var _a;
            const known = (0, buildingTable_1.knownBuilding)(standing);
            if (known === null) {
                return;
            }
            const { entry, kind, limit } = known, version = limit === 'world' ? known : (0, buildings_1.versionFor)(captor, kind), stays = version !== null &&
                !entry.neverCapture &&
                !entry.capital &&
                (0, build_1.isValidSite)(version, city.tile(), game) &&
                // The city is its captor's by now, and this is the one.
                !(limit === 'nation' && (0, buildings_1.countOf)(captor, kind.key, game) > 1) &&
                (wonBack ||
                    Math.floor(game.rng() * 100) < ((_a = entry.conquestProb) !== null && _a !== void 0 ? _a : 0));
            if (stays && version.building === known.building) {
                return;
            }
            standing.destroy();
            if (stays &&
                !(0, buildings_1.buildingsIn)(city, game).some((left) => left.building === version.building)) {
                new version.building(city, game.rules);
            }
        }));
    })),
    // To whoever had none, it's their first.
    new Captured_1.default('civ4-buildings:city/captured/palace', new Low_1.default(), new Effect_1.default((city, captor) => (0, capital_1.default)(captor, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map