"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../../city/Yields");
const strike_1 = require("../../lib/strike");
const City_1 = require("@civ-clone/core-city/City");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const defines_1 = require("../../../tables/defines");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const totals_1 = require("../../lib/totals");
/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
const getRules = (game) => [
    new TurnStart_1.default('civ4-treasury:player/turn-start/collect', new Priority_1.default(950), new Effect_1.default((player) => {
        const treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold), cities = game.cities.getByPlayer(player), [research] = (0, totals_1.totalsOf)(cities, Yields_1.Research);
        treasury
            .income()
            .forEach(({ source, value }) => treasury.add(new Yields_1.Gold(value, source)));
        game.playerResearch
            .getByPlayer(player)
            .add(new Yields_1.Research(defines_1.defines.BASE_RESEARCH_RATE + research, City_1.default.name));
        const unpaid = treasury.value() < 0;
        if (unpaid) {
            treasury.set(0);
        }
        if (!unpaid || cities.length === 0 || (0, isBarbarian_1.default)(player)) {
            (0, strike_1.setTurnsOnStrike)(player, 0, game);
            return;
        }
        const turns = (0, strike_1.turnsOnStrike)(player, game) + 1;
        (0, strike_1.setTurnsOnStrike)(player, turns, game);
        // One goes the second turn, and more the longer it lasts, until the rest can be paid.
        for (let count = 0; count < Math.floor(turns / 2) &&
            (count === 0 || treasury.perTurn() < 0); count++) {
            const unit = (0, strike_1.firstToGo)(player, game);
            if (unit === null) {
                return;
            }
            game.engine.emit('unit:unpaid', unit);
            unit.destroy();
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map