"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WarPlan = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/**
 * A war `planner` chose to have with `against`: what it's getting ready for until it's declared, and what it's at from then
 *  on, until there's peace. Nobody keeps one for a war that was brought to them.
 */
class WarPlan extends RelationRecord_1.default {
    constructor(planner, against, aim, ...args) {
        super(planner, against, ...args);
        this._against = against;
        this._aim = aim;
        this._planner = planner;
        this.addKey('against', 'aim', 'planner');
    }
    against() {
        return this._against;
    }
    aim() {
        return this._aim;
    }
    planner() {
        return this._planner;
    }
    /** The turn it was made on. */
    value() {
        return this.when();
    }
}
exports.WarPlan = WarPlan;
exports.default = WarPlan;
//# sourceMappingURL=WarPlan.js.map