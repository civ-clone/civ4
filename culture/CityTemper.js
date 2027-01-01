"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityTempers = exports.CityTemperRegistry = exports.CityTemper = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Whose culture is in a city's store, for how many turns a city won't yet do as it's told, and the most people it has ever had, which is how hard it is to hold. */
class CityTemper extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._mostPeople = 1;
        this._unrest = 0;
        this._city = city;
        this._culturedBy = city.player();
        this.addKey('city', 'culturedBy', 'mostPeople', 'unrest');
    }
    city() {
        return this._city;
    }
    /** Whose culture its store has: its owner's, but for as long as it takes to change hands. */
    culturedBy() {
        return this._culturedBy;
    }
    setCulturedBy(player) {
        this._culturedBy = player;
    }
    mostPeople() {
        return this._mostPeople;
    }
    /** The turns left until it makes anything again. */
    unrest() {
        return this._unrest;
    }
    note(people) {
        this._mostPeople = Math.max(this._mostPeople, people);
    }
    setUnrest(turns) {
        this._unrest = Math.max(0, turns);
    }
}
exports.CityTemper = CityTemper;
class CityTemperRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityTemper);
        this._byCity = this.index((temper) => temper.city());
    }
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The city's, made the first time it's asked for: only to change, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const temper = new CityTemper(city);
        this.register(temper);
        return temper;
    }
}
exports.CityTemperRegistry = CityTemperRegistry;
exports.cityTempers = (0, Extension_1.defineExtension)('civ4-culture:tempers', {
    create: () => new CityTemperRegistry(),
    disposition: 'state',
});
exports.default = CityTemper;
//# sourceMappingURL=CityTemper.js.map