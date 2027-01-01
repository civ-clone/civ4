"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityWorks = exports.CityWorksRegistry = exports.CityWorks = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a city has in hand besides what it's building: production to go in with the next turn's, left over from the last
 *  thing it finished or brought in from cleared woods, and how far it had got with each thing it put aside.
 */
class CityWorks extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._idle = false;
        this._items = [];
        this._progress = [];
        this._spare = 0;
        this._city = city;
        this.addKey('city', 'spare');
    }
    city() {
        return this._city;
    }
    /** Whether it has already had a turn with nothing to build since what it was building was taken from it. */
    idle() {
        return this._idle;
    }
    setIdle(idle) {
        this._idle = idle;
    }
    /** Before what the city adds to all its production, which it adds to this too. */
    spare() {
        return this._spare;
    }
    addSpare(production) {
        this._spare += production;
    }
    /** Takes all of it, and says how much there was. */
    takeSpare() {
        const spare = this._spare;
        this._spare = 0;
        return spare;
    }
    /** How much had gone into `item` when the city last worked on it. */
    begun(item) {
        var _a;
        return (_a = this._progress[this._items.indexOf(item)]) !== null && _a !== void 0 ? _a : 0;
    }
    setBegun(item, progress) {
        this.forget(item);
        if (progress > 0) {
            this._items.push(item);
            this._progress.push(progress);
        }
    }
    forget(item) {
        const index = this._items.indexOf(item);
        if (index > -1) {
            this._items.splice(index, 1);
            this._progress.splice(index, 1);
        }
    }
}
exports.CityWorks = CityWorks;
class CityWorksRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityWorks);
        this._byCity = this.index((works) => works.city());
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
        const works = new CityWorks(city);
        this.register(works);
        return works;
    }
}
exports.CityWorksRegistry = CityWorksRegistry;
/** Saved with the game. */
exports.cityWorks = (0, Extension_1.defineExtension)('civ4-city:works', {
    create: () => new CityWorksRegistry(),
    disposition: 'state',
});
exports.default = CityWorks;
//# sourceMappingURL=CityWorks.js.map