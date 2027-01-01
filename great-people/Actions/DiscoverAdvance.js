"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoverAdvance = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const discover_1 = require("../lib/discover");
/** A great person finds out all they can of the advance that's most in their line. */
class DiscoverAdvance extends Action_1.default {
    constructor(from, to, unit, advance, amount, game) {
        super(from, to, unit, game.rules);
        this._advance = advance;
        this._amount = amount;
        this._game = game;
        this.addKey('advance', 'amount');
    }
    advance() {
        return this._advance;
    }
    /** How much of it that is. */
    amount() {
        return this._amount;
    }
    // `Action.forUnit` would put the rules where the advance goes.
    forUnit(unit) {
        return new DiscoverAdvance(this.from(), this.to(), unit, this._advance, this._amount, this._game);
    }
    perform() {
        (0, discover_1.discover)(this.unit(), this._advance, this._game);
    }
}
exports.DiscoverAdvance = DiscoverAdvance;
DiscoverAdvance.transient = ['_game'];
exports.default = DiscoverAdvance;
//# sourceMappingURL=DiscoverAdvance.js.map