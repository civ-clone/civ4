"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serve = exports.setFree = exports.followMaster = exports.mayServe = void 0;
const Vassalage_1 = require("../Vassalage");
const wars_1 = require("../../diplomacy/lib/wars");
const vassals_1 = require("./vassals");
const enemies_1 = require("../../diplomacy/lib/enemies");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const dependencies_1 = require("../../diplomacy/lib/dependencies");
const hasMet_1 = require("../../diplomacy/lib/hasMet");
const isComputer_1 = require("../../diplomacy/lib/isComputer");
const trading_1 = require("../../diplomacy/lib/trading");
const score_1 = require("../../score/lib/score");
const makeContact_1 = require("@civ-clone/base-diplomacy-interaction-contact/makeContact");
const isIn = (player, game) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules).includes(player) &&
    game.cities.getByPlayer(player).length > 0;
/**
 * Whether `player` could come to serve `master`, were they willing. Nobody serves somebody who serves somebody else, and a
 *  person serves nobody.
 */
const mayServe = (player, master, game) => player !== master &&
    (0, isComputer_1.isComputer)(player, game) &&
    [player, master].every((each) => isIn(each, game) && (0, vassals_1.masterOf)(each, game) === null) &&
    (0, hasMet_1.hasMet)(player, master, game) &&
    (0, trading_1.knowsTrading)(master, 'vassalTrading', game) &&
    // To protect somebody is to fight whoever they're fighting, which nobody does while anybody on their side has sworn peace with them.
    ((0, enemies_1.areEnemies)(player, master, game) ||
        (0, wars_1.atWarWith)(player, game).every((enemy) => ((0, hasMet_1.hasMet)(master, enemy, game) && (0, enemies_1.areEnemies)(master, enemy, game)) ||
            (0, vassals_1.sideOf)(master, game).every((one) => (0, vassals_1.sideOf)(enemy, game).every((each) => !(0, wars_1.isPeaceSworn)(one, each, game)))));
exports.mayServe = mayServe;
/** `player` joins whoever they serve in every war they're in, with those they'd not met too, and is at peace with everybody else. */
const followMaster = (player, game) => {
    const master = (0, vassals_1.masterOf)(player, game);
    if (master === null) {
        return;
    }
    const theirs = (0, wars_1.atWarWith)(master, game);
    (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
        .filter((other) => other !== player &&
        other !== master &&
        ((0, hasMet_1.hasMet)(player, other, game) || theirs.includes(other)))
        .forEach((other) => {
        const isMasters = theirs.includes(other);
        if (isMasters) {
            (0, makeContact_1.makeContact)(game.interactions, player, other, game.rules, game.turn);
        }
        const isOurs = (0, enemies_1.areEnemies)(player, other, game);
        if (isMasters && !isOurs) {
            // It's no choice of theirs.
            (0, declareWar_1.declareWar)((0, dependencies_1.dependenciesOf)(game), player, other, true);
        }
        else if (!isMasters && isOurs) {
            (0, wars_1.endWar)(player, other, game);
        }
    });
};
exports.followMaster = followMaster;
const meetEachOthers = (player, other, game) => (0, civilizations_1.civilizations)(game.players.entries(), game.rules)
    .filter((third) => third !== player && third !== other)
    .forEach((third) => {
    const unmet = [player, other].filter((each) => !(0, hasMet_1.hasMet)(each, third, game));
    if (unmet.length === 1) {
        (0, makeContact_1.makeContact)(game.interactions, unmet[0], third, game.rules, game.turn);
    }
});
/** `player` is their own again. They go on with whatever wars they're in. */
const setFree = (player, why, game) => {
    const registry = game.extension(Vassalage_1.vassalages), vassalage = registry.getByVassal(player);
    if (vassalage === null) {
        return;
    }
    registry.unregister(vassalage);
    game.engine.emit('vassal:freed', player, vassalage.master(), why);
};
exports.setFree = setFree;
/**
 * `player` serves `master` from now on: having given in to them if the two were at war, which is over, and otherwise for
 *  their protection. Says whether it could be.
 */
const serve = (player, master, game) => {
    if (!(0, exports.mayServe)(player, master, game)) {
        return false;
    }
    const surrendered = (0, enemies_1.areEnemies)(player, master, game);
    if (surrendered) {
        (0, wars_1.endWar)(player, master, game);
    }
    (0, vassals_1.vassalsOf)(player, game).forEach((each) => (0, exports.setFree)(each, 'end', game));
    meetEachOthers(player, master, game);
    if (!surrendered) {
        // To protect somebody is to fight those they're fighting.
        (0, wars_1.atWarWith)(player, game).forEach((enemy) => {
            // They may be fighting them by now, as somebody before is on the same side.
            if (!(0, enemies_1.areEnemies)(master, enemy, game)) {
                (0, declareWar_1.declareWar)((0, dependencies_1.dependenciesOf)(game), master, enemy, true);
            }
        });
    }
    game
        .extension(Vassalage_1.vassalages)
        .register(new Vassalage_1.default(player, master, surrendered, game.turn.value(), (0, score_1.landOf)(player, game)));
    (0, exports.followMaster)(player, game);
    game.engine.emit('vassal:made', player, master, surrendered);
    return true;
};
exports.serve = serve;
//# sourceMappingURL=become.js.map