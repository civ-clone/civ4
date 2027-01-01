"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cultureOnTiles = exports.CultureOnTileRegistry = exports.CultureOnTile = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How much of a player's culture has reached a tile. */
class CultureOnTile extends DataObject_1.DataObject {
    constructor(tile, player, value = 0) {
        super();
        this._player = player;
        this._tile = tile;
        this._value = value;
        this.addKey('player', 'tile', 'value');
    }
    player() {
        return this._player;
    }
    tile() {
        return this._tile;
    }
    value() {
        return this._value;
    }
    setValue(value) {
        this._value = value;
    }
}
exports.CultureOnTile = CultureOnTile;
class CultureOnTileRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CultureOnTile);
        this._byTile = this.index((entry) => entry.tile());
    }
    getByTile(tile) {
        return this._byTile.get(tile);
    }
    valueOf(tile, player) {
        var _a, _b;
        return (_b = (_a = this.of(tile, player)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0;
    }
    add(tile, player, value) {
        this.set(tile, player, this.valueOf(tile, player) + value);
    }
    atLeast(tile, player, value) {
        this.set(tile, player, Math.max(value, this.valueOf(tile, player)));
    }
    set(tile, player, value) {
        const existing = this.of(tile, player);
        if (existing !== undefined) {
            existing.setValue(value);
        }
        else if (value > 0) {
            this.register(new CultureOnTile(tile, player, value));
        }
    }
    of(tile, player) {
        return this.getByTile(tile).find((entry) => entry.player() === player);
    }
}
exports.CultureOnTileRegistry = CultureOnTileRegistry;
exports.cultureOnTiles = (0, Extension_1.defineExtension)('civ4-culture:tiles', {
    create: () => new CultureOnTileRegistry(),
    disposition: 'state',
});
exports.default = CultureOnTile;
//# sourceMappingURL=CultureOnTile.js.map