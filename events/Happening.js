"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.happenings = exports.HappeningRegistry = exports.Happening = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** An event that has happened to a player, who has yet to say what's to be done about it. */
class Happening extends DataObject_1.DataObject {
    constructor(event, player, turn, scene) {
        super();
        this._building = scene.building;
        this._city = scene.city;
        this._event = event;
        this._other = scene.other;
        this._otherCity = scene.otherCity;
        this._player = player;
        this._religion = scene.religion;
        this._tile = scene.tile;
        this._turn = turn;
        this._unit = scene.unit;
        this.addKey('building', 'city', 'event', 'other', 'otherCity', 'player', 'religion', 'tile', 'turn', 'unit');
    }
    building() {
        return this._building;
    }
    city() {
        return this._city;
    }
    event() {
        return this._event;
    }
    other() {
        return this._other;
    }
    otherCity() {
        return this._otherCity;
    }
    player() {
        return this._player;
    }
    religion() {
        return this._religion;
    }
    tile() {
        return this._tile;
    }
    turn() {
        return this._turn;
    }
    unit() {
        return this._unit;
    }
}
exports.Happening = Happening;
class HappeningRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Happening);
        this._byPlayer = this.index((happening) => happening.player());
    }
    getByPlayer(player) {
        return this._byPlayer.get(player);
    }
}
exports.HappeningRegistry = HappeningRegistry;
/** Saved with the game, until it's settled. */
exports.happenings = (0, Extension_1.defineExtension)('civ4-events:happenings', {
    create: () => new HappeningRegistry(),
    disposition: 'state',
});
exports.default = Happening;
//# sourceMappingURL=Happening.js.map