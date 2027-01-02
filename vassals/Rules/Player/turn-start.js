"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const become_1 = require("../../lib/become");
const willing_1 = require("../../lib/willing");
const vassals_1 = require("../../lib/vassals");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const wars_1 = require("../../../diplomacy/lib/wars");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isComputer_1 = require("../../../diplomacy/lib/isComputer");
const leaders_1 = require("../../../diplomacy/lib/leaders");
/** When computer players come to serve each other, and when they've had enough of it. Who comes to a person waits to be taken in (`approaches`). */
const getRules = (game) => [
    new TurnStart_1.default('civ4-vassals:player/turn-start/serve', 
    // Before anybody thinks of wars.
    new Priorities_1.Low(), new Effect_1.default((player) => {
        var _a, _b;
        if (!(0, isComputer_1.isComputer)(player, game)) {
            // Nobody serves who's somebody to play them, such as who's just taken their seat.
            (0, become_1.setFree)(player, 'choice', game);
            return;
        }
        if ((0, vassals_1.isVassal)(player, game)) {
            // They may have met somebody their master's at war with.
            (0, become_1.followMaster)(player, game);
            if ((0, willing_1.wouldLeave)(player, game)) {
                (0, become_1.setFree)(player, (0, willing_1.mayRevolt)(player, game) ? 'revolt' : 'choice', game);
            }
            return;
        }
        const victor = (0, wars_1.atWarWith)(player, game).find((other) => (0, isComputer_1.isComputer)(other, game) &&
            (0, willing_1.wouldTakeIn)(player, game) &&
            (0, willing_1.wouldSurrender)(player, other, game));
        if (victor !== undefined) {
            (0, become_1.serve)(player, victor, game);
            return;
        }
        const once = (_b = (_a = (0, leaders_1.temperOf)(player).contactRands) === null || _a === void 0 ? void 0 : _a.PermanentAlliance) !== null && _b !== void 0 ? _b : 0;
        if (once <= 0 || game.rng() * once >= 1) {
            return;
        }
        const protector = (0, civilizations_1.civilizations)(game.players.entries(), game.rules).find((other) => (0, isComputer_1.isComputer)(other, game) &&
            (0, become_1.mayServe)(player, other, game) &&
            !(0, enemies_1.areEnemies)(player, other, game) &&
            (0, willing_1.wouldServe)(player, other, game));
        if (protector !== undefined) {
            (0, become_1.serve)(player, protector, game);
        }
    })),
    // They see whatever of the world is their vassals'.
    new TurnStart_1.default('civ4-vassals:player/turn-start/sight', new Priorities_1.Low(), new Criterion_1.default((player) => (0, vassals_1.vassalsOf)(player, game).length > 0), new Effect_1.default((player) => game.playerWorlds.getByPlayer(player).register(...(0, vassals_1.vassalsOf)(player, game)
        .flatMap((vassal) => game.cities.getByPlayer(vassal))
        .flatMap((city) => { var _a; return [city.tile(), ...((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : [])]; })))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map