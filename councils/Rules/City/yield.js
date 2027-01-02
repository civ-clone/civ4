"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../world/Yields");
const Council_1 = require("@civ-clone/base-council/Council");
const sessions_1 = require("../../lib/sessions");
const chamber_1 = require("../../lib/chamber");
const religions_1 = require("../../../religion/lib/religions");
const voteSources_1 = require("../../../tables/voteSources");
const buildings_1 = require("../../../buildings/lib/buildings");
/** What a council's religion has its own buildings make, for everybody who hasn't defied it. */
const getRules = (game) => [
    new Yield_1.Yield('civ4-councils:city/yield/religion', new Effect_1.default((city) => voteSources_1.voteSources.flatMap(({ key, religionYields }) => {
        if (religionYields === undefined) {
            return [];
        }
        const council = game
            .extension(Council_1.councils)
            .entries()
            .find((council) => council.name() === key), religion = council ? (0, chamber_1.religionOf)(council) : null;
        if (!council ||
            religion === null ||
            !(0, sessions_1.isSitting)(council) ||
            council.isOutcast(city.player()) ||
            !(0, religions_1.religionsIn)(city, game).includes(religion)) {
            return [];
        }
        const count = (0, buildings_1.workingIn)(city, game).filter(({ entry }) => entry.religionType === religion.entry.key).length;
        return count === 0
            ? []
            : [new Yields_1.Production(count * religionYields.production, key)];
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map