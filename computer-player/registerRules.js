"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.UPGRADES_A_TURN = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Escorts_1 = require("./Strategies/Escorts");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Priority_2 = require("@civ-clone/core-strategy/Rules/Priority");
const ruling_1 = require("./Rules/Player/ruling");
const UpgradeUnits_1 = require("@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits");
const greatPeople_1 = require("./greatPeople");
const Envoys_1 = require("./Strategies/Envoys");
const Founders_1 = require("./Strategies/Founders");
const NuclearWeapons_1 = require("./Strategies/NuclearWeapons");
const Refuge_1 = require("./Strategies/Refuge");
const SeaWorkers_1 = require("./Strategies/SeaWorkers");
const Sieges_1 = require("./Strategies/Sieges");
const Spies_1 = require("./Strategies/Spies");
const core_game_1 = require("@civ-clone/core-game");
const personality_1 = require("./personality");
const judging_1 = require("./Rules/Player/judging");
const roles_1 = require("./Rules/Unit/roles");
const ruling_2 = require("./Rules/Player/ruling");
/** The most units a computer player pays to upgrade in a turn. */
exports.UPGRADES_A_TURN = 2;
const register = (game) => {
    (0, personality_1.register)(game);
    game.rules.register(
    // Before whatever else a unit in a city would be told to.
    new Priority_2.default('civ4-computer-player:strategy/priority/errands-first', new Criterion_1.default((action, strategy) => [
        Envoys_1.default,
        Escorts_1.default,
        Founders_1.default,
        NuclearWeapons_1.default,
        Refuge_1.default,
        SeaWorkers_1.default,
        Sieges_1.default,
        Spies_1.default,
    ].some((Type) => strategy instanceof Type)), new Effect_1.default(() => new Priorities_1.High())), 
    // Once all that comes of the move has: the village they came to is theirs, and not whoever's who comes after them.
    new Moved_1.default('civ4-computer-player:unit/moved/escort', new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default((unit) => !unit.destroyed()), new Effect_1.default((unit, action) => (0, Escorts_1.follow)(unit, action.from(), game))), ...(0, judging_1.default)(game), ...(0, roles_1.default)(), ...(0, ruling_2.default)(game));
    game.strategies.register(new Envoys_1.default(game), new Escorts_1.default(game), new NuclearWeapons_1.default(game), new Refuge_1.default(game), new SeaWorkers_1.default(game), new Sieges_1.default(game), new Spies_1.default(game));
    (0, greatPeople_1.default)(game);
    // Once all else is paid for: what's kept back isn't spent on it.
    game.strategies.register(new UpgradeUnits_1.default(game.rules, game.cities, game.units, game.playerTreasuries, {
        reserve: (cities) => ruling_1.RESERVE + ruling_1.RESERVE_PER_CITY * cities,
        aTurn: exports.UPGRADES_A_TURN,
    }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map