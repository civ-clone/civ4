"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _SeaWork_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeaWork = void 0;
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const workerJobs_1 = require("../../unit/workerJobs");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const unitTable_1 = require("../../unit/unitTable");
const jobs = workerJobs_1.workerJobs.filter(({ build: { key } }) => unitTable_1.unitTable.some(({ entry: { builds, domain } }) => domain === 'Sea' && (builds === null || builds === void 0 ? void 0 : builds[key])));
/** What there is for a player's Work Boats to do, in one game. */
class SeaWork {
    constructor(game) {
        _SeaWork_game.set(this, void 0);
        __classPrivateFieldSet(this, _SeaWork_game, game, "f");
    }
    sitesOf(city) {
        var _a;
        const player = city.player(), available = __classPrivateFieldGet(this, _SeaWork_game, "f").rules.get(Available_1.default);
        return ((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : [])
            .filter((tile) => tile.isWater() &&
            __classPrivateFieldGet(this, _SeaWork_game, "f").tileImprovements.getByTile(tile).length === 0 &&
            (0, resourceOn_1.resourceKnownTo)(tile, player, __classPrivateFieldGet(this, _SeaWork_game, "f")) !== null)
            .flatMap((tile) => jobs
            .filter(({ improvement }) => improvement !== null &&
            available.some((rule) => rule.validate(tile, improvement, player)))
            .slice(0, 1)
            .map(({ job }) => ({ job, tile })));
    }
    /** Everything in `player`'s waters they know how to fetch, that nobody has. */
    sites(player) {
        return __classPrivateFieldGet(this, _SeaWork_game, "f").cities
            .getByPlayer(player)
            .flatMap((city) => this.sitesOf(city));
    }
}
exports.SeaWork = SeaWork;
_SeaWork_game = new WeakMap();
exports.default = SeaWork;
//# sourceMappingURL=SeaWork.js.map