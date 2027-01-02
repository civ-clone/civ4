"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foundedCorporations = exports.FoundedCorporationRegistry = exports.FoundedCorporation = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A corporation somebody has founded: where it's run from, and every city it has a branch in. */
class FoundedCorporation extends DataObject_1.DataObject {
    constructor(name, headquarters, turn) {
        super();
        this._cities = [];
        this._headquarters = headquarters;
        this._name = name;
        this._turn = turn;
        this.addKey('cities', 'headquarters', 'name', 'turn');
    }
    cities() {
        return [...this._cities];
    }
    has(city) {
        return this._cities.includes(city);
    }
    /** The city it was founded in, whoever's it is by now, or `null` once that's gone. */
    headquarters() {
        return this._headquarters;
    }
    /** What the tables call it. */
    name() {
        return this._name;
    }
    turn() {
        return this._turn;
    }
    open(city) {
        if (!this.has(city)) {
            this._cities.push(city);
        }
    }
    close(city) {
        this._cities = this._cities.filter((other) => other !== city);
    }
    /** `city` is no more. */
    forget(city) {
        this.close(city);
        if (this._headquarters === city) {
            this._headquarters = null;
        }
    }
}
exports.FoundedCorporation = FoundedCorporation;
class FoundedCorporationRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(FoundedCorporation);
    }
    called(name) {
        var _a;
        return (_a = this.entries().find((founded) => founded.name() === name)) !== null && _a !== void 0 ? _a : null;
    }
    /** Those with a branch in `city`. */
    inCity(city) {
        return this.length === 0 ? [] : this.filter((founded) => founded.has(city));
    }
}
exports.FoundedCorporationRegistry = FoundedCorporationRegistry;
exports.foundedCorporations = (0, Extension_1.defineExtension)('civ4-corporations:founded', {
    create: () => new FoundedCorporationRegistry(),
    disposition: 'state',
});
exports.default = FoundedCorporation;
//# sourceMappingURL=FoundedCorporation.js.map