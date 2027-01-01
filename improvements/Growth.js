"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.growths = exports.GrowthRegistry = exports.Growth = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How far something that grows when it's worked, a Cottage say, has come towards what it grows into. */
class Growth extends DataObject_1.DataObject {
    constructor(improvement) {
        super();
        this._value = 0;
        this._improvement = improvement;
        this.addKey('improvement', 'value');
    }
    improvement() {
        return this._improvement;
    }
    value() {
        return this._value;
    }
    add(value) {
        this._value += value;
    }
}
exports.Growth = Growth;
class GrowthRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Growth);
        this._byImprovement = this.index((growth) => growth.improvement());
    }
    /** How far `improvement` has come: nowhere, until it's been worked. */
    valueOf(improvement) {
        var _a, _b;
        return (_b = (_a = this._byImprovement.get(improvement)[0]) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0;
    }
    add(improvement, value) {
        let [growth] = this._byImprovement.get(improvement);
        if (growth === undefined) {
            growth = new Growth(improvement);
            this.register(growth);
        }
        growth.add(value);
        return growth.value();
    }
    forget(improvement) {
        this.unregister(...this._byImprovement.get(improvement));
    }
}
exports.GrowthRegistry = GrowthRegistry;
exports.growths = (0, Extension_1.defineExtension)('civ4-improvements:growth', {
    create: () => new GrowthRegistry(),
    disposition: 'state',
});
exports.default = Growth;
//# sourceMappingURL=Growth.js.map