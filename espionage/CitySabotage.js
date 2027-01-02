"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sufferedBy = exports.sabotages = exports.CitySabotageRegistry = exports.CitySabotage = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** What spies have done to a city that it hasn't got over: for how many turns its water is bad, and its people are stirred up. */
class CitySabotage extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._poisoned = 0;
        this._stirred = 0;
        this._city = city;
        this.addKey('city', 'poisoned', 'stirred');
    }
    city() {
        return this._city;
    }
    poisoned() {
        return this._poisoned;
    }
    stirred() {
        return this._stirred;
    }
    poison(turns) {
        this._poisoned += turns;
    }
    stir(turns) {
        this._stirred += turns;
    }
    /** A turn passes: it's a little better. */
    pass() {
        this._poisoned = Math.max(0, this._poisoned - 1);
        this._stirred = Math.max(0, this._stirred - 1);
    }
    isOver() {
        return this._poisoned === 0 && this._stirred === 0;
    }
}
exports.CitySabotage = CitySabotage;
class CitySabotageRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CitySabotage);
        this._byCity = this.index((sabotage) => sabotage.city());
    }
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The same, made the first time it's asked for: only to change, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const sabotage = new CitySabotage(city);
        this.register(sabotage);
        return sabotage;
    }
}
exports.CitySabotageRegistry = CitySabotageRegistry;
/** Saved with the game, while there's anything to get over. */
exports.sabotages = (0, Extension_1.defineExtension)('civ4-espionage:sabotages', {
    create: () => new CitySabotageRegistry(),
    disposition: 'state',
});
/** How many of `city`'s people are made ill, and how many unhappy, by what spies have done to it. */
const sufferedBy = (city, game) => {
    var _a, _b;
    const sabotage = game.extension(exports.sabotages).getByCity(city);
    return { ill: (_a = sabotage === null || sabotage === void 0 ? void 0 : sabotage.poisoned()) !== null && _a !== void 0 ? _a : 0, unhappy: (_b = sabotage === null || sabotage === void 0 ? void 0 : sabotage.stirred()) !== null && _b !== void 0 ? _b : 0 };
};
exports.sufferedBy = sufferedBy;
exports.default = CitySabotage;
//# sourceMappingURL=CitySabotage.js.map