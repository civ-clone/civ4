"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Start_1 = require("@civ-clone/core-engine/Rules/Start");
const worldSize_1 = require("../../lib/worldSize");
const startWorld_1 = require("@civ-clone/base-world-start/lib/startWorld");
const worlds_1 = require("../../../tables/worlds");
const { gridHeight, gridWidth } = worlds_1.worlds.find(({ key }) => key === 'Standard');
/** A new game's world: a Standard one, unless its options say otherwise. */
const getRules = ({ engine, landMasses, rules, }) => [
    new Start_1.default('civ4-world:engine/start', new Effect_1.default(() => {
        (0, startWorld_1.default)(rules, engine, {
            landMassRegistry: landMasses,
            defaults: {
                topologyId: 'square',
                height: gridHeight * worldSize_1.TILES_TO_A_STEP,
                width: gridWidth * worldSize_1.TILES_TO_A_STEP,
                landCoverage: 0.22,
                landSize: 0.2,
                maxIterations: 20,
            },
            topologyIds: ['square'],
            check: () => {
                if (engine.option('earth', false)) {
                    throw new Error("start: these rules have no Earth map yet, so the 'earth' option can't be used.");
                }
            },
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map