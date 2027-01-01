"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Started_1 = require("@civ-clone/core-science/Rules/Started");
const AdvanceProgress_1 = require("../../AdvanceProgress");
/** What's found out of an advance stays with it, whatever its player turns to. */
const getRules = (game) => [
    new Started_1.default('civ4-science:research/started/progress', new Priorities_1.High(), new Effect_1.default((research, advance) => {
        const own = game.extension(AdvanceProgress_1.advanceProgress).forPlayer(research.player()), at = own.at(), progress = research.progress();
        if (at === advance.name) {
            return;
        }
        if (at !== null) {
            own.set(at, progress.value());
            progress.set(0);
        }
        // What was over from the last one they finished goes into this.
        progress.set(progress.value() + own.take(advance.name));
        own.setAt(advance.name);
    })),
    new Complete_1.default('civ4-science:research/complete/progress', new Priorities_1.High(), new Effect_1.default((research, { constructor }) => {
        var _a;
        const own = game
            .extension(AdvanceProgress_1.advanceProgress)
            .getByPlayer(research.player());
        own === null || own === void 0 ? void 0 : own.take(constructor.name);
        if ((own === null || own === void 0 ? void 0 : own.at()) !== constructor.name) {
            return;
        }
        own.setAt(null);
        // Had from somebody else, there was nothing over.
        if (((_a = research.cleared()) === null || _a === void 0 ? void 0 : _a.reason) === 'acquired') {
            research.progress().set(0);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=progress.js.map