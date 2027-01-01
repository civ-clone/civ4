"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gameTurns = exports.yearOf = void 0;
const defines_1 = require("../../tables/defines");
const speeds_1 = require("../../tables/speeds");
/** How many turns take how many months each, one after another, at the usual speed. */
const calendar = speeds_1.speeds.find(({ key }) => key === 'Normal').gameTurn;
/** The year of `turn`, the first being 1. The last of them go on as they end. */
const yearOf = (turn) => {
    let left = Math.max(0, turn - 1), months = 0;
    calendar.forEach(({ monthIncrement, turnsPerIncrement }, index) => {
        const passed = index === calendar.length - 1 ? left : Math.min(left, turnsPerIncrement);
        months += passed * monthIncrement;
        left -= passed;
    });
    return defines_1.defines.START_YEAR + Math.floor(months / 12);
};
exports.yearOf = yearOf;
/** How many turns a game lasts, if nobody wins it sooner. */
exports.gameTurns = calendar.reduce((total, { turnsPerIncrement }) => total + turnsPerIncrement, 0);
exports.default = exports.yearOf;
//# sourceMappingURL=calendar.js.map