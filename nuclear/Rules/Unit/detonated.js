"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const weapons_1 = require("../../lib/weapons");
const Detonated_1 = require("@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Struck_1 = require("../Struck");
const explode_1 = require("../../lib/explode");
/** What comes of a nuclear weapon sent at `tile`: nothing, if one of those it was sent at stops it. */
const getRules = (game) => [
    new Detonated_1.default('civ4-nuclear:unit/detonated', new Effect_1.default((unit, tile) => {
        var _a;
        const victims = (0, weapons_1.victimsAt)(unit, tile, game), chance = (0, weapons_1.chanceOfStopping)(unit, victims, game);
        if (chance > 0 && Math.floor(game.rng() * 100) < chance) {
            game.engine.emit('unit:nuclear-stopped', unit);
            return;
        }
        game.engine.emit('unit:nuclear-detonation', unit, tile);
        // Who had what there is asked before there's less of it.
        game.rules.process(Struck_1.default, unit, tile, victims);
        (0, explode_1.explode)(tile, (_a = (0, weapons_1.blastOf)(unit)) !== null && _a !== void 0 ? _a : 0, unit.player(), game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=detonated.js.map