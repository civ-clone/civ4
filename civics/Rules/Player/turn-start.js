"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const civics_1 = require("../../lib/civics");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const PlayerCivics_1 = require("../../PlayerCivics");
const revolution_1 = require("../../lib/revolution");
const getRules = (game) => [
    new TurnStart_1.default('civ4-civics:player/turn-start/settle', new Priority_1.default(0), new Effect_1.default((player) => { var _a; return (_a = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.settle(); })),
    // Once its cities have done nothing for another turn.
    new TurnStart_1.default('civ4-civics:player/turn-start/anarchy', new Priority_1.default(4000), new Effect_1.default((player) => {
        var _a;
        const own = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player);
        if (own === null || own === void 0 ? void 0 : own.endTurnOfAnarchy()) {
            (0, revolution_1.resettle)(player, game);
            game.engine.emit('player:anarchy-over', player);
        }
        // Nobody has anything to lose by what they can't govern by any more. Somebody who has never changed theirs has none of
        //  their own yet, and may have to have one that everybody does.
        if (((_a = own === null || own === void 0 ? void 0 : own.anarchy()) !== null && _a !== void 0 ? _a : 0) === 0) {
            const now = (0, civics_1.civicsOf)(player, game), next = (0, civics_1.stillChosen)(player, game);
            if (next.some((civic, index) => civic !== now[index])) {
                const keys = next.map(({ key }) => key);
                game.extension(PlayerCivics_1.playerCivics).forPlayer(player, keys).fallBackOn(keys);
                (0, revolution_1.resettle)(player, game);
                game.engine.emit('player:civics-changed', player, keys, 0);
            }
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map