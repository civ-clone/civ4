"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Income_1 = require("@civ-clone/core-treasury/Rules/Income");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const costs_1 = require("../../lib/costs");
const totals_1 = require("../../lib/totals");
/** What a turn brings in, and what it costs. */
const getRules = (game) => [
    new Income_1.default('civ4-treasury:treasury/income', new Effect_1.default((treasury) => {
        if (treasury.yield() !== Yields_1.Gold) {
            return [];
        }
        const [value] = (0, totals_1.totalsOf)(game.cities.getByPlayer(treasury.player()), Yields_1.Gold);
        return [{ source: 'income', value }, ...(0, costs_1.costsOf)(treasury.player(), game)];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=income.js.map