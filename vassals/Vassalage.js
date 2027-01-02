"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vassalages = exports.VassalageRegistry = exports.Vassalage = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** One player serving another: whether they were beaten into it, when it began, and how much land each had then. */
class Vassalage extends DataObject_1.DataObject {
    constructor(vassal, master, surrendered, began, landThen) {
        super();
        this._vassal = vassal;
        this._master = master;
        this._surrendered = surrendered;
        this._began = began;
        this._landThen = landThen;
        this.addKey('vassal', 'master', 'surrendered', 'began', 'landThen');
    }
    vassal() {
        return this._vassal;
    }
    master() {
        return this._master;
    }
    /** Whether the vassal gave in to them in a war, rather than asking for their protection. */
    surrendered() {
        return this._surrendered;
    }
    /** The turn it began. */
    began() {
        return this._began;
    }
    /** How many tiles of land the vassal held then. */
    landThen() {
        return this._landThen;
    }
}
exports.Vassalage = Vassalage;
class VassalageRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Vassalage);
        this._byVassal = this.index((vassalage) => vassalage.vassal());
        this._byMaster = this.index((vassalage) => vassalage.master());
    }
    getByVassal(player) {
        var _a;
        return (_a = this._byVassal.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    getByMaster(player) {
        return this._byMaster.get(player);
    }
}
exports.VassalageRegistry = VassalageRegistry;
/** Saved with the game: everybody who serves somebody else. */
exports.vassalages = (0, Extension_1.defineExtension)('civ4-vassals:vassalages', {
    create: () => new VassalageRegistry(),
    disposition: 'state',
});
exports.default = Vassalage;
//# sourceMappingURL=Vassalage.js.map