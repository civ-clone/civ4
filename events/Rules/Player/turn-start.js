"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Fortune_1 = require("../../Fortune");
const happen_1 = require("../../lib/happen");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isComputer_1 = require("../../../diplomacy/lib/isComputer");
const settle_1 = require("../../../happiness/lib/settle");
const after = (steps) => new Priority_1.default(new Priorities_1.Low().value() + steps);
const getRules = (game) => [
    // What was only for a while wears off.
    new TurnStart_1.default('civ4-events:player/turn-start/pass', after(1), new Effect_1.default((player) => {
        const marks = game.extension(Fortune_1.fortunes);
        game.cities.getByPlayer(player).forEach((city) => {
            if ((0, Fortune_1.fortuneOf)(city, Fortune_1.HAPPY_TURNS, game) > 0) {
                marks.add(city, Fortune_1.HAPPY_TURNS, -1);
                (0, settle_1.settle)(city, game);
            }
        });
        game.units.getByPlayer(player).forEach((unit) => {
            const until = (0, Fortune_1.fortuneOf)(unit, Fortune_1.HELD_UNTIL, game);
            if (until > game.turn.value()) {
                unit.moves().set(0);
            }
            else if (until > 0) {
                marks.forget(unit);
            }
        });
    })),
    new TurnStart_1.default('civ4-events:player/turn-start/happen', after(2), new Effect_1.default((player) => (0, happen_1.mayHappen)(player, game))),
    new TurnStart_1.default('civ4-events:player/turn-start/ask', 
    // Once they've heard from whoever else has something to say.
    after(4), new Criterion_1.default((player) => !(0, isComputer_1.isComputer)(player, game)), new Effect_1.default((player) => {
        (0, happen_1.askAbout)(player, game).catch(console.error);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map