"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Infiltrate = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const spies_1 = require("../lib/spies");
/** A Great Spy goes to ground in somebody's city, and is worth a great deal of points against them. */
class Infiltrate extends Action_1.default {
    constructor(from, to, unit, game) {
        super(from, to, unit, game.rules);
        this._game = game;
        this.addKey('points');
    }
    points() {
        return (0, spies_1.infiltrationOf)(this.unit(), this._game);
    }
    // `Action.forUnit` would put the rules where the game goes.
    forUnit(unit) {
        return new Infiltrate(this.from(), this.to(), unit, this._game);
    }
    perform() {
        (0, spies_1.infiltrate)(this.unit(), this._game);
    }
}
exports.Infiltrate = Infiltrate;
Infiltrate.transient = ['_game'];
exports.default = Infiltrate;
//# sourceMappingURL=Infiltrate.js.map