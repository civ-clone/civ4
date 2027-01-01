"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadUnit = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const lead_1 = require("../lib/lead");
/** A Great General leads a unit that's with them: the one chosen, or else the strongest. */
class LeadUnit extends Action_1.default {
    constructor(from, to, unit, choices, game) {
        super(from, to, unit, game.rules);
        this._choices = choices;
        this._game = game;
        this.addKey('choices');
    }
    choices() {
        return this._choices;
    }
    // `Action.forUnit` would put the rules where the choices go.
    forUnit(unit) {
        return new LeadUnit(this.from(), this.to(), unit, this._choices, this._game);
    }
    /** `choice` is one of `choices()`, or its id: anybody else does nothing. */
    perform(choice = this._choices[0]) {
        const chosen = this._choices.find((each) => each === choice || each.id() === choice);
        if (chosen !== undefined) {
            (0, lead_1.lead)(this.unit(), chosen, this._game);
        }
    }
}
exports.LeadUnit = LeadUnit;
LeadUnit.transient = ['_game'];
exports.default = LeadUnit;
//# sourceMappingURL=LeadUnit.js.map