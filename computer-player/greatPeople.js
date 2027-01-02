"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.PATIENCE = void 0;
// What a computer player does with its great people, by the strategies any game with them can have: an Engineer hurries a
//  Wonder and a Merchant goes on a trade mission, where there's one to, once there's no shrine or corporation for them to
//  found, several start a golden age, and whoever's left with nothing to do joins the city that makes most of them.
const Units_1 = require("../unit/Units");
const Founders_1 = require("./Strategies/Founders");
const HurryWithGreatEngineers_1 = require("@civ-clone/base-strategy-great-person/Strategies/HurryWithGreatEngineers");
const SettleGreatPeople_1 = require("@civ-clone/base-strategy-great-person/Strategies/SettleGreatPeople");
const StartGoldenAgesWithGreatPeople_1 = require("@civ-clone/base-strategy-great-person/Strategies/StartGoldenAgesWithGreatPeople");
const TradeWithGreatMerchants_1 = require("@civ-clone/base-strategy-great-person/Strategies/TradeWithGreatMerchants");
/** How many turns one waits for something better before settling: every turn in a city counts. */
exports.PATIENCE = 5;
const register = (game) => {
    const founding = new Founders_1.default(game), 
    // Neither has anything for somebody who could do better by founding something.
    hurrying = new (class extends HurryWithGreatEngineers_1.default {
        targetFor(unit) {
            return founding.wants(unit) ? null : super.targetFor(unit);
        }
    })(game), trading = new (class extends TradeWithGreatMerchants_1.default {
        targetFor(unit) {
            return founding.wants(unit) ? null : super.targetFor(unit);
        }
    })(game), isNeeded = (unit) => founding.wants(unit) || hurrying.wants(unit) || trading.wants(unit), settling = new SettleGreatPeople_1.default(game, {
        kinds: [
            Units_1.GreatArtist,
            Units_1.GreatEngineer,
            Units_1.GreatGeneral,
            Units_1.GreatMerchant,
            Units_1.GreatProphet,
            Units_1.GreatScientist,
            Units_1.GreatSpy,
        ],
        leave: isNeeded,
        patience: exports.PATIENCE,
        use: 'join',
    });
    game.strategies.register(founding, hurrying, trading, settling, new StartGoldenAgesWithGreatPeople_1.default(game, {
        leave: (unit) => isNeeded(unit) || settling.wants(unit),
    }));
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=greatPeople.js.map