"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VillageAmbush = exports.VillageHealing = exports.VillageLesson = exports.VillageMap = exports.Nomads = exports.Gold = exports.Advance = void 0;
const Action_1 = require("@civ-clone/core-goody-hut/Action");
const apart_1 = require("../world/lib/apart");
const barbarianPlayer_1 = require("@civ-clone/base-barbarians/lib/barbarianPlayer");
const spawnUnits_1 = require("@civ-clone/base-barbarians/lib/spawnUnits");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const onTile_1 = require("../world/lib/onTile");
const training_1 = require("../unit/lib/training");
var Advance_1 = require("@civ-clone/base-goody-hut-advance/Advance");
Object.defineProperty(exports, "Advance", { enumerable: true, get: function () { return Advance_1.Advance; } });
var Gold_1 = require("@civ-clone/base-goody-hut-gold/Gold");
Object.defineProperty(exports, "Gold", { enumerable: true, get: function () { return Gold_1.Gold; } });
var Nomads_1 = require("@civ-clone/base-goody-hut-nomads/Nomads");
Object.defineProperty(exports, "Nomads", { enumerable: true, get: function () { return Nomads_1.Nomads; } });
/** What a village comes to, as the table has it. */
class VillageOutcome extends Action_1.default {
    constructor(goodyHut, unit, entry, game) {
        super(goodyHut, unit);
        this._entry = entry;
        this._game = game;
    }
}
VillageOutcome.transient = ['_entry', '_game'];
/** The villagers tell of somewhere not far off. */
class VillageMap extends VillageOutcome {
    perform() {
        const { rng } = this._game, { mapOffset = 0, mapProb = 0, mapRange = 0 } = this._entry, from = this.goodyHut().tile(), known = this._game.playerWorlds.getByPlayer(this.unit().player()), 
        // Somewhere nobody of theirs has been, the further off the better.
        [about] = from
            .getSurroundingArea(mapOffset)
            .entries()
            .filter((tile) => !known.includes(tile))
            .map((tile) => [
            tile,
            rng() * (0, apart_1.apart)(from, tile).distance,
        ])
            .reduce((best, next) => (next[1] > best[1] ? next : best), [from, 0]);
        known.register(...about
            .getSurroundingArea(mapRange)
            .entries()
            .filter((tile) => (0, apart_1.apart)(about, tile).distance <= mapRange &&
            rng() * 100 < mapProb &&
            !known.includes(tile)));
    }
}
exports.VillageMap = VillageMap;
/** The villagers teach the unit to fight. */
class VillageLesson extends VillageOutcome {
    perform() {
        var _a;
        (0, experience_1.gainExperience)(this.unit(), (_a = this._entry.experience) !== null && _a !== void 0 ? _a : 0, 'event', (0, experience_1.experienceDependencies)(this._game), { modified: false });
    }
}
exports.VillageLesson = VillageLesson;
/** The villagers tend to the unit. */
class VillageHealing extends VillageOutcome {
    perform() {
        var _a;
        this.unit().setDamage(Math.max(0, this.unit().damage() - ((_a = this._entry.healing) !== null && _a !== void 0 ? _a : 0)));
    }
}
exports.VillageHealing = VillageHealing;
/** The villagers fight: some of them come out on each side, and never fewer than so many where there's room. */
class VillageAmbush extends VillageOutcome {
    perform() {
        const { rng, rules, units } = this._game, { barbarianClass = '', barbarianUnitProb = 0, minBarbarians = 0, } = this._entry, tile = this.goodyHut().tile(), barbarians = (0, barbarianPlayer_1.barbarianPlayer)(this._game, tile.map()), kind = (0, training_1.unitFor)(barbarians, barbarianClass), come = (to) => (0, spawnUnits_1.createUnit)(kind.unit, barbarians, to, rules), room = () => tile
            .getNeighbours()
            .filter((beside) => beside.isLand() &&
            !(0, onTile_1.isPeak)(beside) &&
            this._game.cities.getByTile(beside) === null &&
            units.getByTile(beside).length === 0);
        if (kind === null) {
            return;
        }
        const count = room()
            .filter(() => rng() * 100 < barbarianUnitProb)
            .map(come).length;
        room()
            .slice(0, Math.max(0, minBarbarians - count))
            .forEach(come);
    }
}
exports.VillageAmbush = VillageAmbush;
//# sourceMappingURL=Villages.js.map