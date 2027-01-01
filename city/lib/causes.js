"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnt = exports.added = void 0;
const advanceTable_1 = require("../../science/advanceTable");
const advances_1 = require("../../tables/advances");
const added = (causes) => causes.reduce((total, [amount]) => total + amount, 0);
exports.added = added;
/** What `player` has of `kind` in every city for what they've learnt, as often as they have: there's always more of the last. */
const learnt = (player, kind, { playerResearch }) => {
    const known = playerResearch.getByPlayer(player).complete();
    return advances_1.advances
        .filter((entry) => entry[kind] !== undefined)
        .map((entry) => {
        const AdvanceType = (0, advanceTable_1.advanceOf)(entry.key);
        return [
            entry[kind] *
                known.filter((advance) => advance instanceof AdvanceType).length,
            entry.key,
        ];
    });
};
exports.learnt = learnt;
//# sourceMappingURL=causes.js.map