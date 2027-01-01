"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TradeRates_1 = require("../../TradeRates");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MaxRate_1 = require("@civ-clone/core-trade-rate/Rules/MaxRate");
const advanceTable_1 = require("../../../science/advanceTable");
const hasMet_1 = require("../../../diplomacy/lib/hasMet");
const opensCulture = advanceTable_1.advanceTable.filter(({ entry }) => { var _a; return (_a = entry.commerceFlexible) === null || _a === void 0 ? void 0 : _a.culture; });
/** Commerce goes to culture only with what opens that, and to espionage only once there's somebody to spy on. */
const getRules = (game) => [
    new MaxRate_1.default('civ4-trade-rate:player/max-rate/culture', new Criterion_1.default((player, rate) => rate instanceof TradeRates_1.Culture), new Effect_1.default((player) => opensCulture.some(({ advance }) => game.playerResearch.getByPlayer(player).completed(advance))
        ? 1
        : 0)),
    new MaxRate_1.default('civ4-trade-rate:player/max-rate/espionage', new Criterion_1.default((player, rate) => rate instanceof TradeRates_1.Espionage), new Effect_1.default((player) => game.players.some((other) => other !== player && (0, hasMet_1.hasMet)(player, other, game))
        ? 1
        : 0)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=max-rate.js.map