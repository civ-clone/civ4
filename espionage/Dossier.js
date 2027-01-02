"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dossiers = exports.DossierRegistry = exports.Dossier = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a player has on another: the espionage points gathered against them, how much of what's made goes to that beside
 *  what goes to others, and the turn until which their spies are watched for.
 */
class Dossier extends DataObject_1.DataObject {
    constructor(player, on) {
        super();
        this._points = 0;
        this._watchedUntil = 0;
        this._weight = 0;
        this._player = player;
        this._on = on;
        this.addKey('on', 'player', 'points', 'watchedUntil', 'weight');
    }
    on() {
        return this._on;
    }
    player() {
        return this._player;
    }
    points() {
        return this._points;
    }
    watchedUntil() {
        return this._watchedUntil;
    }
    weight() {
        return this._weight;
    }
    gain(points) {
        this._points += points;
    }
    spend(points) {
        this._points = Math.max(0, this._points - points);
    }
    watch(until) {
        this._watchedUntil = until;
    }
    weigh(weight) {
        this._weight = Math.max(0, Math.floor(weight));
    }
}
exports.Dossier = Dossier;
class DossierRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Dossier);
        this._byPlayer = this.index((dossier) => dossier.player());
    }
    getByPlayer(player) {
        return this._byPlayer.get(player);
    }
    of(player, on) {
        var _a;
        return ((_a = this.getByPlayer(player).find((dossier) => dossier.on() === on)) !== null && _a !== void 0 ? _a : null);
    }
    /** The same, made the first time it's asked for: only to change, as one made is saved. */
    open(player, on) {
        const existing = this.of(player, on);
        if (existing !== null) {
            return existing;
        }
        const dossier = new Dossier(player, on);
        this.register(dossier);
        return dossier;
    }
}
exports.DossierRegistry = DossierRegistry;
/** Saved with the game. Whoever has none on another has gathered nothing against them. */
exports.dossiers = (0, Extension_1.defineExtension)('civ4-espionage:dossiers', {
    create: () => new DossierRegistry(),
    disposition: 'state',
});
exports.default = Dossier;
//# sourceMappingURL=Dossier.js.map