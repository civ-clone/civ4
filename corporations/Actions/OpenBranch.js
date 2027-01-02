"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenBranch = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const executives_1 = require("../lib/executives");
/** An Executive opens a branch of their corporation in the city they're in, for `cost` gold, if all goes well. */
class OpenBranch extends Action_1.default {
    constructor(from, to, unit, city, game) {
        super(from, to, unit, game.rules);
        this._city = city;
        this._game = game;
        this.addKey('corporation', 'cost');
    }
    corporation() {
        return (0, executives_1.employerOf)(this.unit()).key;
    }
    cost() {
        return (0, executives_1.openingCost)(this.unit().player(), this._city, (0, executives_1.employerOf)(this.unit()), this._game);
    }
    // `Action.forUnit` would put the rules where the city goes.
    forUnit(unit) {
        return new OpenBranch(this.from(), this.to(), unit, this._city, this._game);
    }
    perform() {
        (0, executives_1.openBranch)(this.unit(), this._game);
    }
}
exports.OpenBranch = OpenBranch;
OpenBranch.transient = ['_game'];
exports.default = OpenBranch;
//# sourceMappingURL=OpenBranch.js.map