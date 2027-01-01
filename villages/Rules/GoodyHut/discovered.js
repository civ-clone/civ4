"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const entering_1 = require("@civ-clone/base-goody-hut/lib/entering");
const Discovered_1 = require("@civ-clone/core-goody-hut/Rules/Discovered");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const level_1 = require("../../../difficulty/level");
const action_1 = require("./action");
/** How many times something else is drawn in place of what can't be had. After that, there's nothing there. */
const TRIES = 10;
/** What comes of a village is drawn from what its finder's own level has in them, as often as each is there. */
const getRules = (game) => [
    new Discovered_1.default('civ4-villages:goody-hut/discovered/gone', new Effect_1.default((0, entering_1.removeHut)(game.goodyHuts))),
    new Discovered_1.default('civ4-villages:goody-hut/discovered/outcome', new Effect_1.default((goodyHut, unit) => {
        const { goodies } = (0, level_1.levelOf)(unit.player(), game.difficulty, game.clients), offered = goodyHut.actions(unit);
        for (let tries = 0; tries < TRIES; tries++) {
            const drawn = goodies[Math.floor(goodies.length * game.rng())], action = offered.find((action) => (0, action_1.outcomeOf)(action) === drawn);
            if (action !== undefined) {
                goodyHut.action(action);
                return;
            }
        }
    })),
    new Discovered_1.default('civ4-villages:goody-hut/discovered/told', new Effect_1.default((0, entering_1.emitHutDiscovered)(game.engine))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=discovered.js.map