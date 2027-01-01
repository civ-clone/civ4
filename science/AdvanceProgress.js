"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.advanceProgress = exports.AdvanceProgressRegistry = exports.AdvanceProgress = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a player has found out of each advance they aren't at, by its name: what's put aside is there to take up again.
 *  And which they are at, whose own is with their research.
 */
class AdvanceProgress extends DataObject_1.default {
    constructor(player) {
        super();
        this._at = null;
        this._found = {};
        this._player = player;
        this.addKey('at', 'found', 'player');
    }
    player() {
        return this._player;
    }
    at() {
        return this._at;
    }
    setAt(name) {
        this._at = name;
    }
    found() {
        return { ...this._found };
    }
    of(advance) {
        var _a;
        return (_a = this._found[advance.name]) !== null && _a !== void 0 ? _a : 0;
    }
    set(name, amount) {
        const { [name]: _, ...others } = this._found;
        this._found = amount > 0 ? { ...others, [name]: amount } : others;
    }
    /** All there is of `name`, which is somewhere else from now on. */
    take(name) {
        var _a;
        const amount = (_a = this._found[name]) !== null && _a !== void 0 ? _a : 0;
        this.set(name, 0);
        return amount;
    }
}
exports.AdvanceProgress = AdvanceProgress;
class AdvanceProgressRegistry extends EntityRegistry_1.default {
    constructor() {
        super(AdvanceProgress);
        this._byPlayer = this.index((progress) => progress.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const progress = new AdvanceProgress(player);
        this.register(progress);
        return progress;
    }
}
exports.AdvanceProgressRegistry = AdvanceProgressRegistry;
exports.advanceProgress = (0, Extension_1.defineExtension)('civ4-science:progress', {
    create: () => new AdvanceProgressRegistry(),
    disposition: 'state',
});
exports.default = AdvanceProgress;
//# sourceMappingURL=AdvanceProgress.js.map