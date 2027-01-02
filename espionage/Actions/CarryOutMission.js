"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarryOutMission = exports.missionKey = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const spies_1 = require("../lib/spies");
/** What one mission is called among the rest: what it is, and what it's done to. */
const missionKey = ({ mission, target, }) => target === null ? mission : `${mission}:${target}`;
exports.missionKey = missionKey;
/** A spy does one of what they could where they are: whichever is chosen. */
class CarryOutMission extends Action_1.default {
    constructor(from, to, unit, offers, game) {
        super(from, to, unit, game.rules);
        this._game = game;
        this._offers = offers;
    }
    /** What there is to choose from: a page asks for it with what else it says of each, so it isn't among the keys. */
    offers() {
        return this._offers;
    }
    // `Action.forUnit` would put the rules where the missions go.
    forUnit(unit) {
        return new CarryOutMission(this.from(), this.to(), unit, this._offers, this._game);
    }
    /** `choice` is one of theirs by its `missionKey`: without one that is, nothing's done. */
    perform(choice) {
        const chosen = this._offers.find((offer) => (0, exports.missionKey)(offer) === choice);
        if (chosen !== undefined) {
            (0, spies_1.carryOut)(this.unit(), chosen.mission, chosen.target, this._game);
        }
    }
}
exports.CarryOutMission = CarryOutMission;
CarryOutMission.transient = ['_game'];
exports.default = CarryOutMission;
//# sourceMappingURL=CarryOutMission.js.map