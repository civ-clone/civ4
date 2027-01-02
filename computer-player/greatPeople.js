"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.PATIENCE = void 0;
// What a computer player does with its great people, by the strategies any game with them can have: an Engineer hurries a
//  Wonder and a Merchant goes on a trade mission, where there's one to, once there's no shrine or corporation for them to
//  found, several start a golden age, and whoever's left with nothing to do joins the city that makes most of them.
const Units_1 = require("../unit/Units");
const Founders_1 = require("./Strategies/Founders");
const SpokenFor_1 = require("../great-people/Rules/SpokenFor");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const HurryWithGreatEngineers_1 = require("@civ-clone/base-strategy-great-person/Strategies/HurryWithGreatEngineers");
const SettleGreatPeople_1 = require("@civ-clone/base-strategy-great-person/Strategies/SettleGreatPeople");
const StartGoldenAgesWithGreatPeople_1 = require("@civ-clone/base-strategy-great-person/Strategies/StartGoldenAgesWithGreatPeople");
const TradeWithGreatMerchants_1 = require("@civ-clone/base-strategy-great-person/Strategies/TradeWithGreatMerchants");
/** How many turns one waits for something better before settling: every turn in a city counts. */
exports.PATIENCE = 5;
const register = (game) => {
    const founding = new Founders_1.default(game), hurrying = new HurryWithGreatEngineers_1.default(game), trading = new TradeWithGreatMerchants_1.default(game), isNeeded = (unit) => founding.wants(unit) || hurrying.wants(unit) || trading.wants(unit), asked = new WeakMap(), 
    // Everybody waiting for a golden age asks it of everybody else, and it takes looking over every city: so once a turn for
    //  each, or as their player learns something. What one of them is to do is always asked afresh, as somebody else may
    //  have done it meanwhile.
    isSpokenFor = (unit) => {
        var _a;
        const player = unit.player(), when = [
            game.turn.value(),
            player.id(),
            game.playerResearch.getByPlayer(player).complete().length,
        ].join(), [last, answer] = (_a = asked.get(unit)) !== null && _a !== void 0 ? _a : [null, false];
        if (last === when) {
            return answer;
        }
        const now = isNeeded(unit);
        asked.set(unit, [when, now]);
        return now;
    }, settling = new SettleGreatPeople_1.default(game, {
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
    // Nor does anybody else's golden age take them.
    game.rules.register(new SpokenFor_1.default('civ4-computer-player:unit/spoken-for', new Effect_1.default((unit) => !(0, isHuman_1.default)(unit.player(), game.clients) && isSpokenFor(unit))));
    game.strategies.register(founding, hurrying, trading, settling, new StartGoldenAgesWithGreatPeople_1.default(game, {
        leave: (unit) => isNeeded(unit) || settling.wants(unit),
    }));
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=greatPeople.js.map