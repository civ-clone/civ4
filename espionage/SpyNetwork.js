"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spyNetworks = exports.SpyNetworkRegistry = exports.SpyNetwork = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** All the espionage points a player has ever made, which spies go by on both sides, and what this turn's cities have made. */
class SpyNetwork extends DataObject_1.DataObject {
    constructor(player) {
        super();
        this._ever = 0;
        this._made = 0;
        this._player = player;
        this.addKey('ever', 'made', 'player');
    }
    ever() {
        return this._ever;
    }
    made() {
        return this._made;
    }
    player() {
        return this._player;
    }
    add(points) {
        this._ever += points;
    }
    make(points) {
        this._made += points;
    }
    /** What's been made since this was last asked, in whole points: what's left over is kept for the next turn. */
    take() {
        // To a hundredth, as a share of commerce is.
        const whole = Math.floor(Math.round(this._made * 100) / 100);
        this._made = Math.max(0, this._made - whole);
        return whole;
    }
}
exports.SpyNetwork = SpyNetwork;
class SpyNetworkRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(SpyNetwork);
        this._byPlayer = this.index((network) => network.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The same, made the first time it's asked for: only to change, as one made is saved. */
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const network = new SpyNetwork(player);
        this.register(network);
        return network;
    }
}
exports.SpyNetworkRegistry = SpyNetworkRegistry;
/** Saved with the game. */
exports.spyNetworks = (0, Extension_1.defineExtension)('civ4-espionage:networks', {
    create: () => new SpyNetworkRegistry(),
    disposition: 'state',
});
exports.default = SpyNetwork;
//# sourceMappingURL=SpyNetwork.js.map