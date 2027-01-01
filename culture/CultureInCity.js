"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cultureInCities = exports.CultureInCityRegistry = exports.CultureInCity = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What somebody other than its owner has of a city: the culture they gathered there, and how often its people have risen
 *  to join them. One is kept for whoever has held it, its owner included. What its owner has gathered is in its store.
 */
class CultureInCity extends DataObject_1.DataObject {
    constructor(city, player) {
        super();
        this._culture = 0;
        this._revolts = 0;
        this._wasTheirs = false;
        this._city = city;
        this._player = player;
        this.addKey('city', 'culture', 'player', 'revolts', 'wasTheirs');
    }
    city() {
        return this._city;
    }
    culture() {
        return this._culture;
    }
    player() {
        return this._player;
    }
    revolts() {
        return this._revolts;
    }
    /** Whether they have ever held it. */
    wasTheirs() {
        return this._wasTheirs;
    }
    setCulture(culture) {
        this._culture = culture;
    }
    setRevolts(revolts) {
        this._revolts = revolts;
    }
    setWasTheirs() {
        this._wasTheirs = true;
    }
}
exports.CultureInCity = CultureInCity;
class CultureInCityRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CultureInCity);
        this._byCity = this.index((entry) => entry.city());
    }
    getByCity(city) {
        return this._byCity.get(city);
    }
    of(city, player) {
        var _a;
        return ((_a = this.getByCity(city).find((entry) => entry.player() === player)) !== null && _a !== void 0 ? _a : null);
    }
    /** What `player` has of `city`, made the first time it's asked for: only to add to, as one made is saved. */
    forPlayer(city, player) {
        const existing = this.of(city, player);
        if (existing !== null) {
            return existing;
        }
        const entry = new CultureInCity(city, player);
        this.register(entry);
        return entry;
    }
}
exports.CultureInCityRegistry = CultureInCityRegistry;
exports.cultureInCities = (0, Extension_1.defineExtension)('civ4-culture:cities', {
    create: () => new CultureInCityRegistry(),
    disposition: 'state',
});
exports.default = CultureInCity;
//# sourceMappingURL=CultureInCity.js.map