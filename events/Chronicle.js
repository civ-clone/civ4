"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chronicles = exports.ChronicleRegistry = exports.Chronicle = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Which events a player has had, or can't have, or, for nobody in particular, which this game doesn't have at all. */
class Chronicle extends DataObject_1.DataObject {
    constructor(player, events = []) {
        super();
        this._events = [];
        this._events = [...events];
        this._player = player;
        this.addKey('events', 'player');
    }
    events() {
        return [...this._events];
    }
    player() {
        return this._player;
    }
    has(event) {
        return this._events.includes(event);
    }
    note(event) {
        if (!this.has(event)) {
            this._events = [...this._events, event];
        }
    }
}
exports.Chronicle = Chronicle;
class ChronicleRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Chronicle);
        this._byPlayer = this.index((chronicle) => chronicle.player());
    }
    getByPlayer(player) {
        var _a;
        return ((_a = (player === null
            ? this.entries().find((chronicle) => chronicle.player() === null)
            : this._byPlayer.get(player)[0])) !== null && _a !== void 0 ? _a : null);
    }
    /** The same, made the first time it's asked for: only to change, as one made is saved. */
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const chronicle = new Chronicle(player);
        this.register(chronicle);
        return chronicle;
    }
}
exports.ChronicleRegistry = ChronicleRegistry;
/** Saved with the game. */
exports.chronicles = (0, Extension_1.defineExtension)('civ4-events:chronicles', {
    create: () => new ChronicleRegistry(),
    disposition: 'state',
});
exports.default = Chronicle;
//# sourceMappingURL=Chronicle.js.map