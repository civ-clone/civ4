"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareEverything = exports.shareAdvance = exports.wouldLearn = void 0;
const Projects_1 = require("../Projects");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const projectTable_1 = require("../projectTable");
const ProjectRegistry_1 = require("../ProjectRegistry");
/** How many others have to know something. */
const HOLDERS = (0, projectTable_1.knownProject)(Projects_1.Internet).entry.techShare;
/** Whether `player` has yet to learn what enough others they've met know. */
const isBehind = (player, AdvanceType, game) => {
    const knows = (by) => game.playerResearch.getByPlayer(by).completed(AdvanceType);
    return (!knows(player) &&
        (0, civilizations_1.civilizations)(game.players.entries(), game.rules).filter((other) => other !== player && knows(other) && (0, hasMet_1.hasMet)(player, other, game)).length >= HOLDERS);
};
/** What the Internet would bring `player` now. */
const wouldLearn = (player, game) => game.advances
    .entries()
    .filter((AdvanceType) => isBehind(player, AdvanceType, game));
exports.wouldLearn = wouldLearn;
/** Gives whoever has the Internet what enough others they've met know. */
const shareAdvance = (AdvanceType, game) => game
    .extension(ProjectRegistry_1.projectsDone)
    .filter((project) => project instanceof Projects_1.Internet)
    .map((project) => project.player())
    .filter((player) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules).includes(player) &&
    isBehind(player, AdvanceType, game))
    .forEach((player) => game.playerResearch.getByPlayer(player).addAdvance(AdvanceType));
exports.shareAdvance = shareAdvance;
/** The same of all there is to know, for as long as anybody has it. */
const shareEverything = (game) => {
    if (game.extension(ProjectRegistry_1.projectsDone).count(Projects_1.Internet) === 0) {
        return;
    }
    game.advances
        .entries()
        .forEach((AdvanceType) => (0, exports.shareAdvance)(AdvanceType, game));
};
exports.shareEverything = shareEverything;
//# sourceMappingURL=shareAdvances.js.map