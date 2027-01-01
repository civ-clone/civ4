"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.builtBys = exports.BuiltByRegistry = exports.BuiltBy = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Who built a building, and in which year: it makes culture only for them, and twice as much once it's old. */
class BuiltBy extends DataObject_1.DataObject {
    constructor(building, player, year) {
        super();
        this._building = building;
        this._player = player;
        this._year = year;
        this.addKey('building', 'player', 'year');
    }
    building() {
        return this._building;
    }
    player() {
        return this._player;
    }
    year() {
        return this._year;
    }
}
exports.BuiltBy = BuiltBy;
class BuiltByRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(BuiltBy);
        this._byBuilding = this.index((built) => built.building());
    }
    getByBuilding(building) {
        var _a;
        return (_a = this._byBuilding.get(building)[0]) !== null && _a !== void 0 ? _a : null;
    }
    forget(building) {
        this.unregister(...this._byBuilding.get(building).slice());
    }
    record(building, player, year) {
        this.forget(building);
        this.register(new BuiltBy(building, player, year));
    }
}
exports.BuiltByRegistry = BuiltByRegistry;
exports.builtBys = (0, Extension_1.defineExtension)('civ4-culture:built-by', {
    create: () => new BuiltByRegistry(),
    disposition: 'state',
});
exports.default = BuiltBy;
//# sourceMappingURL=BuiltBy.js.map