"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const become_1 = require("../../lib/become");
const vassals_1 = require("../../lib/vassals");
const DeclaredWar_1 = require("@civ-clone/base-diplomacy/Rules/DeclaredWar");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const MayEnterLand_1 = require("@civ-clone/base-diplomacy/Rules/MayEnterLand");
const PeaceTerm_1 = require("@civ-clone/base-deal-term-peace/PeaceTerm");
const TermCarriedOut_1 = require("@civ-clone/core-deal/Rules/TermCarriedOut");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const dependencies_1 = require("../../../diplomacy/lib/dependencies");
const wars_1 = require("../../../diplomacy/lib/wars");
const makeContact_1 = require("@civ-clone/base-diplomacy-interaction-contact/makeContact");
const criteria_1 = require("@civ-clone/core-deal/criteria");
/** Whoever serves somebody has the wars they have, and no others, for as long as they do. */
const getRules = (game) => {
    const follow = (...players) => players
        .flatMap((player) => [player, ...(0, vassals_1.vassalsOf)(player, game)])
        .forEach((player) => (0, become_1.followMaster)(player, game)), bothServeNobody = (player, other) => [player, other].every((each) => (0, vassals_1.masterOf)(each, game) === null);
    return [
        new DeclaredWar_1.default('civ4-vassals:declared-war/together', new Priorities_1.Low(), new Effect_1.default((by, against, forced) => {
            // Who goes for somebody has whoever protects them to reckon with.
            const [first, other] = [by, against].map((player) => { var _a; return (_a = (0, vassals_1.masterOf)(player, game)) !== null && _a !== void 0 ? _a : player; });
            if (first === other) {
                return;
            }
            // Until they've met they can't be at war, though nor are they at peace.
            (0, makeContact_1.makeContact)(game.interactions, first, other, game.rules, game.turn);
            if (!(0, enemies_1.areEnemies)(first, other, game)) {
                (0, declareWar_1.declareWar)((0, dependencies_1.dependenciesOf)(game), first, other, forced || first !== by);
            }
            follow(first, other);
        })),
        // A peace two people agree to is everybody's on either side too.
        new TermCarriedOut_1.default('civ4-vassals:term/carried-out/peace', new Priorities_1.Low(), (0, criteria_1.termIs)(PeaceTerm_1.default), new Effect_1.default((term) => (0, wars_1.endWar)(term.from(), term.to(), game))),
        new Defeated_1.default('civ4-vassals:player/defeated/free', new Effect_1.default((player) => {
            (0, become_1.setFree)(player, 'end', game);
            (0, vassals_1.vassalsOf)(player, game).forEach((vassal) => (0, become_1.setFree)(vassal, 'end', game));
        })),
        // It's not for them to say, nor for anybody to make peace with them alone.
        new TermValid_1.default('civ4-vassals:term/valid/peace', (0, criteria_1.termIs)(PeaceTerm_1.default), new Effect_1.default((term) => bothServeNobody(term.from(), term.to()))),
        // The other way round needs their borders open.
        new MayEnterLand_1.default('civ4-vassals:unit/may-enter-land', new Effect_1.default((unit, tile, partner) => (0, vassals_1.masterOf)(partner, game) === unit.player())),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=war.js.map