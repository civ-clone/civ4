"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConstructBuilding = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const construct_1 = require("../lib/construct");
/** A great person puts up something nobody else can, in the city they're in. Where there's more than one such, it's the one chosen. */
class ConstructBuilding extends Action_1.default {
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
        return new ConstructBuilding(this.from(), this.to(), unit, this._choices, this._game);
    }
    /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
    perform(choice = this._choices[0]) {
        const chosen = this._choices.find((each) => each === choice || each.name === choice);
        if (chosen !== undefined) {
            (0, construct_1.construct)(this.unit(), chosen, this._game);
        }
    }
}
exports.ConstructBuilding = ConstructBuilding;
ConstructBuilding.transient = ['_game'];
exports.default = ConstructBuilding;
//# sourceMappingURL=ConstructBuilding.js.map