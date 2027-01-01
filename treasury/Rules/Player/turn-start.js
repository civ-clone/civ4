"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.totalsOf = void 0;
const Yields_1 = require("../../../city/Yields");
const City_1 = require("@civ-clone/core-city/City");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const defines_1 = require("../../../tables/defines");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** What `cities` make of each of `YieldTypes` between them: the hundredths are added up, and only what's left at the end is lost. */
const totalsOf = (cities, ...YieldTypes) => cities
    .map((city) => (0, reduceYields_1.reduceYields)(city.yields(), ...YieldTypes))
    .reduce((totals, made) => totals.map((total, index) => total + Math.round(made[index] * 100)), YieldTypes.map(() => 0))
    .map((hundredths) => Math.floor(hundredths / 100));
exports.totalsOf = totalsOf;
/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
const getRules = ({ cities, playerResearch, playerTreasuries, }) => [
    new TurnStart_1.default('civ4-treasury:player/turn-start/collect', new Priority_1.default(950), new Effect_1.default((player) => {
        const [gold, research] = (0, exports.totalsOf)(cities.getByPlayer(player), Yields_1.Gold, Yields_1.Research);
        playerTreasuries
            .getByPlayerAndType(player, Yields_1.Gold)
            .add(new Yields_1.Gold(gold, City_1.default.name));
        playerResearch
            .getByPlayer(player)
            .add(new Yields_1.Research(defines_1.defines.BASE_RESEARCH_RATE + research, City_1.default.name));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map