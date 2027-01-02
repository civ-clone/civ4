"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.missionWorth = exports.missionsFrom = exports.isEnvoy = void 0;
const religions_1 = require("../../religion/lib/religions");
const Yields_1 = require("../../city/Yields");
const ruling_1 = require("../Rules/Player/ruling");
const branches_1 = require("./branches");
const corporationTable_1 = require("../../corporations/corporationTable");
const costs_1 = require("../../treasury/lib/costs");
const borders_1 = require("../../diplomacy/lib/borders");
const corporations_1 = require("../../corporations/lib/corporations");
const spread_1 = require("../../religion/lib/spread");
const executives_1 = require("../../corporations/lib/executives");
const religionTable_1 = require("../../religion/religionTable");
/** What going on a mission at all is worth, beside what a building does: a religion's, say, for how people feel and what they make of it. */
const A_MISSION = 5;
/** And a branch, whatever it brings in, as only those who have one can send anybody to open more. */
const A_BRANCH = 10;
/** Whether whoever `entry` is of is a Missionary or an Executive: somebody with something to take to cities. */
const isEnvoy = ({ corporationSpreads, religionSpreads, }) => corporationSpreads !== undefined || religionSpreads !== undefined;
exports.isEnvoy = isEnvoy;
/** Whether `player` would have the religion called `key` in `city`: their state's anywhere, or any where there's none of theirs. */
const wantsReligion = (player, key, city, game) => {
    const known = (0, religionTable_1.religionCalled)(key), there = (0, religions_1.religionsIn)(city, game);
    return ((0, religions_1.foundedAs)(known, game) !== null &&
        !there.includes(known) &&
        ((0, religions_1.stateReligionOf)(player, game) === known
            ? city.player() === player || (0, spread_1.mayTakeHold)(city, known, game)
            : city.player() === player && there.length === 0));
};
/** How many turns a branch may take to bring in what it'd cost to open, but for how much dearer everything has become. */
const PAYS_IN = 40;
/** Whether `player` would have the corporation called `key` in `city`, and can pay for it out of what they don't keep back. */
const wantsBranch = (player, key, city, game) => {
    const corporation = (0, corporationTable_1.corporationCalled)(key), cost = (0, executives_1.openingCost)(player, city, corporation, game), kept = ruling_1.RESERVE + ruling_1.RESERVE_PER_CITY * game.cities.getByPlayer(player).length;
    return ((0, corporations_1.isLetIn)(player, corporation, game) &&
        (0, corporations_1.mayOpenIn)(city, corporation, game) &&
        (0, branches_1.branchGain)(player, city, corporation, game) *
            PAYS_IN *
            (100 + (0, costs_1.inflationFor)(player, game)) >=
            cost * 100 &&
        cost + kept <=
            game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).value());
};
/** The cities `player` would send such as `entry` to from `from`, by land: their own first, and the nearest of each. */
const missionsFrom = (from, player, { corporationSpreads = {}, religionSpreads = {} }, game) => {
    const land = game.landMasses.getByTile(from), isAbroad = (city) => (city.player() === player ? 0 : 1);
    return game.cities
        .filter((city) => !city.destroyed() &&
        game.landMasses.getByTile(city.tile()) === land &&
        (city.player() === player ||
            (0, borders_1.haveOpenBorders)(player, city.player(), game)) &&
        (Object.keys(religionSpreads).some((key) => wantsReligion(player, key, city, game)) ||
            Object.keys(corporationSpreads).some((key) => wantsBranch(player, key, city, game))))
        .sort((city, other) => isAbroad(city) - isAbroad(other) ||
        city.tile().distanceFrom(from) - other.tile().distanceFrom(from));
};
exports.missionsFrom = missionsFrom;
/** How keen `player` is on sending such as `entry`, for `missions` they could go on: what a religion is worth, or the best branch. Ours. */
const missionWorth = (player, { corporationSpreads = {} }, missions, game) => Object.keys(corporationSpreads).reduce((_, key) => {
    const corporation = (0, corporationTable_1.corporationCalled)(key);
    return (A_BRANCH +
        Math.max(0, ...missions.map((city) => (0, branches_1.branchGain)(player, city, corporation, game))));
}, A_MISSION);
exports.missionWorth = missionWorth;
exports.default = exports.missionsFrom;
//# sourceMappingURL=missions.js.map