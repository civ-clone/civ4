"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BombardCity = exports.CityBombarded = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Rule_1 = require("@civ-clone/core-rule/Rule");
/** What comes of a unit having bombarded a city. */
class CityBombarded extends Rule_1.default {
}
exports.CityBombarded = CityBombarded;
/** Wears down what a city beside the unit does for those who defend it, and hurts none of them. It stays where it is. */
class BombardCity extends Action_1.default {
    constructor(from, to, unit, city, ruleRegistry) {
        super(from, to, unit, ruleRegistry);
        this._city = city;
    }
    perform() {
        this.ruleRegistry().process(CityBombarded, this.unit(), this._city, this);
    }
}
exports.BombardCity = BombardCity;
exports.default = BombardCity;
//# sourceMappingURL=BombardCity.js.map