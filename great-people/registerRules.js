"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const GreatGeneralProgress_1 = require("@civ-clone/base-great-general/GreatGeneralProgress");
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Unit/action");
const yield_1 = require("./Rules/City/yield");
const styles_1 = require("@civ-clone/core-great-person/styles");
const done_1 = require("./Rules/Unit/done");
const first_1 = require("./Rules/Research/first");
const generals_1 = require("./Rules/Unit/generals");
const goldenAge_1 = require("./Rules/Player/goldenAge");
const greatPeopleTable_1 = require("./greatPeopleTable");
const join_1 = require("@civ-clone/base-unit-action-great-person/join");
const goldenAge_2 = require("@civ-clone/base-golden-age/goldenAge");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const greatWork_1 = require("@civ-clone/base-unit-action-great-person/greatWork");
const GoldenAgePointsFactor_1 = require("@civ-clone/base-golden-age/Rules/GoldenAgePointsFactor");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const prefix = 'civ4-great-people';
const register = (game) => {
    (0, greatPeople_1.registerGreatPeople)(game, {
        prefix,
        kinds: greatPeopleTable_1.greatPeopleTable.map(({ kind }) => kind),
    });
    (0, greatWork_1.registerGreatWorks)(game, { prefix, kinds: action_1.artists });
    game.classes.register(GreatGeneralProgress_1.GreatGeneralProgress);
    (0, goldenAge_2.registerGoldenAges)(game, { prefix });
    game.rules.register(...(0, styles_1.civ4Threshold)(game, { prefix }, { every: 10 }), ...(0, styles_1.civ4Pool)({ prefix }), ...(0, styles_1.civ4Kind)(game, { prefix }), ...(0, action_1.default)(game), ...(0, yield_1.default)(game), ...(0, join_1.joinedYieldRules)(game, { prefix }), ...(0, done_1.default)(game), ...(0, goldenAge_1.default)(game), ...(0, generals_1.default)(game), ...(0, first_1.default)(game), 
    // It's added to with everything else that hurries them (`greatPeoplePercent`), and not on top of it.
    new GoldenAgePointsFactor_1.default(`${prefix}:golden-age/points-factor`, new Effect_1.default(() => 1)));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map