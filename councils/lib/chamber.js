"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chamberOf = exports.religionOf = exports.seatOf = void 0;
const religionTable_1 = require("../../religion/religionTable");
const religions_1 = require("../../religion/lib/religions");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../tables/defines");
const buildings_1 = require("../../buildings/lib/buildings");
/** The city whose building has `council` meet, while it stands and is of any use. */
const seatOf = (name, game) => {
    var _a;
    return (_a = game.cities
        .entries()
        .find((city) => !city.destroyed() &&
        (0, buildings_1.workingIn)(city, game).some(({ entry: { diploVoteType } }) => diploVoteType === name))) !== null && _a !== void 0 ? _a : null;
};
exports.seatOf = seatOf;
const religionOf = (council) => {
    const basis = council.basis();
    return basis === null ? null : (0, religionTable_1.religionCalled)(basis);
};
exports.religionOf = religionOf;
const chamberOf = (council, game) => {
    var _a, _b;
    const religion = (0, exports.religionOf)(council), everybody = (0, civilizations_1.civilizations)(game.players.entries(), game.rules), isOfIt = (player) => religion !== null && (0, religions_1.stateReligionOf)(player, game) === religion, people = new Map(everybody.map((player) => [
        player,
        game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed() &&
            (religion === null || (0, religions_1.religionsIn)(city, game).includes(religion)))
            .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0),
    ])), members = everybody.filter((player) => people.get(player) > 0), full = members.filter((player) => (religion === null || isOfIt(player)) && !council.isOutcast(player)), holder = (_b = (_a = (0, exports.seatOf)(council.name(), game)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : null, 
    // Whoever has the building always does, and then those with the most people.
    standing = holder !== null && everybody.includes(holder) ? [holder] : [], candidates = [
        ...standing,
        ...full
            .filter((player) => player !== holder)
            .sort((one, other) => people.get(other) - people.get(one))
            .slice(0, defines_1.defines.TEAM_VOTE_MIN_CANDIDATES - standing.length),
    ], votesOf = (player, { stateReligionVotePercent = 0 }) => {
        var _a;
        return Math.floor((((_a = people.get(player)) !== null && _a !== void 0 ? _a : 0) *
            (100 + (isOfIt(player) ? stateReligionVotePercent : 0))) /
            100);
    }, possible = (vote) => everybody.reduce((total, player) => total + votesOf(player, vote), 0);
    return {
        candidates,
        council,
        full,
        members,
        needed: (vote) => Math.floor((possible(vote) * vote.populationThreshold) / 100),
        possible,
        religion,
        votesOf,
    };
};
exports.chamberOf = chamberOf;
exports.default = exports.chamberOf;
//# sourceMappingURL=chamber.js.map