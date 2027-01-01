"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const freeAdvance_1 = require("@civ-clone/base-science-free-advance/freeAdvance");
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPersonBorn_1 = require("@civ-clone/core-great-person/Rules/GreatPersonBorn");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const costOf_1 = require("../../../science/lib/costOf");
const greatPeopleTable_1 = require("../../greatPeopleTable");
const advanceTable_1 = require("../../../science/advanceTable");
const network_1 = require("../../../network/lib/network");
const entryOf = (advance) => { var _a; return (_a = (0, advanceTable_1.knownAdvance)(advance.sourceClass())) === null || _a === void 0 ? void 0 : _a.entry; };
/** Some advances have something for whoever's first to learn them: a great person, or another advance. */
const getRules = (game) => [
    new Complete_1.default('civ4-great-people:research/complete/first', new Priorities_1.Low(), new Criterion_1.default((research, advance) => {
        const entry = entryOf(advance);
        return ((entry === null || entry === void 0 ? void 0 : entry.firstFreeUnitClass) !== undefined ||
            (entry === null || entry === void 0 ? void 0 : entry.firstFreeTechs) !== undefined);
    }), new Criterion_1.default((research, advance) => (0, freeAdvance_1.isFirstToLearn)(research, advance.sourceClass(), game)), new Effect_1.default((research, advance) => {
        const player = research.player(), { firstFreeTechs = 0, firstFreeUnitClass } = entryOf(advance), known = greatPeopleTable_1.greatPeopleTable.find(({ entry }) => entry.class === firstFreeUnitClass), capital = (0, network_1.networkOf)(game).capitalOf(player);
        game.engine.emit('great-people:first-to-learn', player, advance.sourceClass());
        // Nobody's points go to them, nor are the next any dearer for it.
        if (known !== undefined && capital !== null) {
            game.rules.process(GreatPersonBorn_1.default, new known.kind(null, player, capital.tile(), game.rules), capital);
        }
        if (firstFreeTechs > 0) {
            (0, freeAdvance_1.learnFree)(game, research, costOf_1.costOf, { count: firstFreeTechs });
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=first.js.map