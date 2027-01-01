"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.playerCivics = exports.PlayerCivicsRegistry = exports.PlayerCivics = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * How a player governs: the civics they've chosen, by the tables' names for them, one of each kind. And for how many
 *  turns yet there's Anarchy, and how many until they can change them again.
 */
class PlayerCivics extends DataObject_1.DataObject {
    constructor(player, civics) {
        super();
        this._anarchy = 0;
        this._settling = 0;
        this._player = player;
        this._civics = civics;
        this.addKey('anarchy', 'civics', 'player', 'settling');
    }
    player() {
        return this._player;
    }
    civics() {
        return this._civics;
    }
    anarchy() {
        return this._anarchy;
    }
    settling() {
        return this._settling;
    }
    /** Takes up `civics`, after `anarchy` turns of it, and holds to them for `settling` turns. */
    change(civics, anarchy, settling) {
        this._civics = [...civics];
        this._anarchy = anarchy;
        this._settling = settling;
    }
    /** Has to make do with `civics`, and is no less free to change them than before. */
    fallBackOn(civics) {
        this._civics = [...civics];
    }
    /** More of it, for something else that's changed. */
    addAnarchy(turns) {
        this._anarchy += turns;
    }
    /** There's no more of it. Says whether there was any. */
    endAnarchy() {
        const was = this._anarchy > 0;
        this._anarchy = 0;
        return was;
    }
    /** A turn nearer to being free to change again. */
    settle() {
        this._settling = Math.max(0, this._settling - 1);
    }
    /** A turn of Anarchy is over: says whether that was the last. */
    endTurnOfAnarchy() {
        if (this._anarchy === 0) {
            return false;
        }
        this._anarchy--;
        return this._anarchy === 0;
    }
}
exports.PlayerCivics = PlayerCivics;
class PlayerCivicsRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(PlayerCivics);
        this._byPlayer = this.index((civics) => civics.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The same, beginning with `civics` the first time it's wanted. */
    forPlayer(player, civics) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const own = new PlayerCivics(player, civics);
        this.register(own);
        return own;
    }
}
exports.PlayerCivicsRegistry = PlayerCivicsRegistry;
/** Saved with the game. Whoever isn't among them hasn't changed anything yet. */
exports.playerCivics = (0, Extension_1.defineExtension)('civ4-civics:players', {
    create: () => new PlayerCivicsRegistry(),
    disposition: 'state',
});
exports.default = PlayerCivics;
//# sourceMappingURL=PlayerCivics.js.map