"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.openBordersBetween = exports.wouldOpenBorders = void 0;
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const BrokenAgreement_1 = require("@civ-clone/core-agreement/BrokenAgreement");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
const Rules_1 = require("@civ-clone/core-agreement/Rules");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Deal_1 = require("@civ-clone/core-deal/Deal");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const RightOfPassageTerm_1 = require("@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const enemies_1 = require("../../lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const defines_1 = require("../../../tables/defines");
const hasMet_1 = require("../../lib/hasMet");
const borders_1 = require("../../lib/borders");
const isComputer_1 = require("../../lib/isComputer");
const wars_1 = require("../../lib/wars");
const base_attitude_1 = require("@civ-clone/base-attitude");
const trading_1 = require("../../lib/trading");
const leaders_1 = require("../../lib/leaders");
/** What runs over time does until somebody has had enough of it. */
const FOR_GOOD = 100000;
/** Whether `player`'s leader would have its borders open to `other`. */
const wouldOpenBorders = (player, other, game) => (0, wars_1.planFor)(player, other, game) === null &&
    (0, base_attitude_1.remembered)(game, player, other, 'CancelledOpenBorders') === 0 &&
    !(0, trading_1.refusesFor)(player, other, 'openBordersRefuseAttitudeThreshold', game);
exports.wouldOpenBorders = wouldOpenBorders;
/** `player` and `other` open their borders to each other, until one of them has had enough of it. */
const openBordersBetween = (player, other, game) => void (0, agreeing_1.makeAgreement)(game, new Deal_1.default(player, other, new RightOfPassageTerm_1.default(player, other), new RightOfPassageTerm_1.default(other, player)));
exports.openBordersBetween = openBordersBetween;
/** Computer players open their borders to each other, and close them again to those they've come to like less. */
const getRules = (game) => {
    const isOurs = (player) => (0, isComputer_1.isComputer)(player, game), isPassage = (agreement) => agreement.running().some((term) => term instanceof RightOfPassageTerm_1.default);
    return [
        new Rules_1.AgreementLength('civ4-diplomacy:agreement/length', 
        // Whatever else is settled at once along with them, such as peace.
        new Criterion_1.default((deal) => deal
            .terms()
            .filter((term) => term.runs())
            .every((term) => term instanceof RightOfPassageTerm_1.default)), new Effect_1.default(() => FOR_GOOD)),
        new TurnStart_1.default('civ4-diplomacy:player/turn-start/open-borders', new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default(isOurs), new Effect_1.default((player) => {
            var _a, _b;
            const turns = (_b = (_a = (0, leaders_1.temperOf)(player).contactRands) === null || _a === void 0 ? void 0 : _a.OpenBorders) !== null && _b !== void 0 ? _b : 0;
            game
                .extension(Agreement_1.agreements)
                .getByPlayer(player)
                .filter((agreement) => isPassage(agreement) &&
                game.turn.value() - agreement.made() >=
                    defines_1.defines.PEACE_TREATY_LENGTH)
                .forEach((agreement) => {
                const other = agreement.players().find((each) => each !== player);
                if (!(0, exports.wouldOpenBorders)(player, other, game)) {
                    (0, agreeing_1.breakOff)(game, agreement, player);
                }
            });
            (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
                .filter((other) => other !== player &&
                isOurs(other) &&
                (0, hasMet_1.hasMet)(player, other, game) &&
                !(0, enemies_1.areEnemies)(player, other, game) &&
                [player, other].some((each) => (0, borders_1.knowsOpenBorders)(each, game)) &&
                !(0, borders_1.haveOpenBorders)(player, other, game) &&
                game.rng() * turns < 1 &&
                (0, exports.wouldOpenBorders)(player, other, game) &&
                (0, exports.wouldOpenBorders)(other, player, game))
                .forEach((other) => (0, exports.openBordersBetween)(player, other, game));
        })),
        new Rules_1.AgreementEnded('civ4-diplomacy:agreement/ended/open-borders', new Criterion_1.default((agreement, { reason }) => reason === 'broken-off' && isPassage(agreement)), new Effect_1.default((agreement, { brokenBy }) => {
            const other = agreement.players().find((each) => each !== brokenBy), broken = game.extension(BrokenAgreement_1.brokenAgreements);
            (0, base_attitude_1.remember)(game, other, brokenBy, 'CancelledOpenBorders', 1);
            // They had no end but this, so closing them again is no promise broken, which everybody would think the less of
            //  them for.
            if (agreement
                .running()
                .every((term) => term instanceof RightOfPassageTerm_1.default)) {
                broken.unregister(...broken.brokenBy(brokenBy, other).slice(-1));
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=openBorders.js.map