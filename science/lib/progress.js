"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findOut = exports.leftOf = void 0;
const Cost_1 = require("@civ-clone/core-science/Rules/Cost");
const Yields_1 = require("../Yields");
const AdvanceProgress_1 = require("../AdvanceProgress");
/** What `player` has still to find out of `advance`. */
const leftOf = (player, advance, game) => {
    var _a, _b;
    const research = game.playerResearch.getByPlayer(player), [cost] = game.rules.process(Cost_1.default, advance, research), found = research.researching() === advance
        ? research.progress().value()
        : (_b = (_a = game.extension(AdvanceProgress_1.advanceProgress).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.of(advance)) !== null && _b !== void 0 ? _b : 0;
    return Math.max(0, Math.ceil(cost - found));
};
exports.leftOf = leftOf;
/** `player` finds out as much more of `advance`, whether or not they're at it, and knows it if that's all there is. */
const findOut = (player, advance, amount, game, source) => {
    const research = game.playerResearch.getByPlayer(player);
    if (research.researching() === advance) {
        // Its price may have come down since their turn began.
        research
            .cost()
            .set(game.rules.process(Cost_1.default, advance, research)[0]);
        research.add(new Yields_1.Research(amount, source));
        return;
    }
    if (amount >= (0, exports.leftOf)(player, advance, game)) {
        research.addAdvance(advance);
        return;
    }
    const progress = game.extension(AdvanceProgress_1.advanceProgress).forPlayer(player);
    progress.set(advance.name, progress.of(advance) + amount);
};
exports.findOut = findOut;
//# sourceMappingURL=progress.js.map