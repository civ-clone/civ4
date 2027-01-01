"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerReligions = exports.PlayerReligionRegistry = exports.PlayerReligion = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** The religion a player has taken up, if any, and for how many turns yet they hold to that. */
class PlayerReligion extends DataObject_1.DataObject {
    constructor(player) {
        super();
        this._religion = null;
        this._settling = 0;
        this._player = player;
        this.addKey('player', 'religion', 'settling');
    }
    player() {
        return this._player;
    }
    religion() {
        return this._religion;
    }
    settling() {
        return this._settling;
    }
    change(religion, settling) {
        this._religion = religion;
        this._settling = settling;
    }
    /** A turn nearer to being free to change again. */
    settle() {
        this._settling = Math.max(0, this._settling - 1);
    }
}
exports.PlayerReligion = PlayerReligion;
class PlayerReligionRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(PlayerReligion);
        this._byPlayer = this.index((religion) => religion.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The same, made the first time it's wanted. */
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const religion = new PlayerReligion(player);
        this.register(religion);
        return religion;
    }
}
exports.PlayerReligionRegistry = PlayerReligionRegistry;
/** Saved with the game. Whoever isn't among them has never taken one up. */
exports.playerReligions = (0, Extension_1.defineExtension)('civ4-religion:players', {
    create: () => new PlayerReligionRegistry(),
    disposition: 'state',
});
exports.default = PlayerReligion;
//# sourceMappingURL=PlayerReligion.js.map