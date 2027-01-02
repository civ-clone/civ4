"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const explode_1 = require("../../lib/explode");
const buildingTable_1 = require("../../../buildings/buildingTable");
/** How far about its city a plant that blows up lays waste. */
const MELTDOWN = 1;
/** A Nuclear Plant may blow up, if hardly ever. The city loses it, and all else that it might to a nuclear weapon. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-nuclear:player/turn-start/meltdown', new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
        const plant = game.cityImprovements.getByCity(city).find((building) => {
            var _a, _b;
            const odds = (_b = (_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.nukeExplosionRand) !== null && _b !== void 0 ? _b : 0;
            return odds > 0 && Math.floor(game.rng() * odds) === 0;
        });
        if (plant === undefined) {
            return;
        }
        plant.destroy();
        game.engine.emit('city:nuclear-meltdown', city);
        (0, explode_1.explode)(city.tile(), MELTDOWN, null, game);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map