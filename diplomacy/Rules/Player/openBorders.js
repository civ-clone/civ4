"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.wouldOpenBorders = void 0;
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
const Rules_1 = require("@civ-clone/core-agreement/Rules");
const attitude_1 = require("../../lib/attitude");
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
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const wars_1 = require("../../lib/wars");
const base_attitude_1 = require("@civ-clone/base-attitude");
const leaders_1 = require("../../lib/leaders");
/** What runs over time does until somebody has had enough of it. */
const FOR_GOOD = 100000;
/** Whether `player`'s leader would have its borders open to `other`. */
const wouldOpenBorders = (player, other, game) => {
    const refuses = (0, leaders_1.temperOf)(player).openBordersRefuseAttitudeThreshold;
    return ((0, wars_1.planFor)(player, other, game) === null &&
        (0, base_attitude_1.remembered)(game, player, other, 'CancelledOpenBorders') === 0 &&
        (refuses === undefined ||
            attitude_1.attitudeLevels.indexOf((0, attitude_1.attitudeLevel)(player, other, game)) >
                attitude_1.attitudeLevels.findIndex((level) => level === refuses)));
};
exports.wouldOpenBorders = wouldOpenBorders;
/** Computer players open their borders to each other, and close them again to those they've come to like less. */
const getRules = (game) => {
    const isComputer = (player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients), isPassage = (agreement) => agreement.running().some((term) => term instanceof RightOfPassageTerm_1.default);
    return [
        new Rules_1.AgreementLength('civ4-diplomacy:agreement/length', new Effect_1.default(() => FOR_GOOD)),
        new TurnStart_1.default('civ4-diplomacy:player/turn-start/open-borders', new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default(isComputer), new Effect_1.default((player) => {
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
                isComputer(other) &&
                (0, hasMet_1.hasMet)(player, other, game) &&
                !(0, enemies_1.areEnemies)(player, other, game) &&
                [player, other].some((each) => (0, borders_1.knowsOpenBorders)(each, game)) &&
                !(0, borders_1.haveOpenBorders)(player, other, game) &&
                game.rng() * turns < 1 &&
                (0, exports.wouldOpenBorders)(player, other, game) &&
                (0, exports.wouldOpenBorders)(other, player, game))
                .forEach((other) => (0, agreeing_1.makeAgreement)(game, new Deal_1.default(player, other, new RightOfPassageTerm_1.default(player, other), new RightOfPassageTerm_1.default(other, player))));
        })),
        new Rules_1.AgreementEnded('civ4-diplomacy:agreement/ended/open-borders', new Criterion_1.default((agreement, { reason }) => reason === 'broken-off' && isPassage(agreement)), new Effect_1.default((agreement, { brokenBy }) => (0, base_attitude_1.remember)(game, agreement.players().find((each) => each !== brokenBy), brokenBy, 'CancelledOpenBorders', 1))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=openBorders.js.map