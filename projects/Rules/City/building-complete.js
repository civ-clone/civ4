"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Projects_1 = require("../../Projects");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Part_1 = require("@civ-clone/core-spaceship/Part");
const Project_1 = require("../../Project");
const ProjectRegistry_1 = require("../../ProjectRegistry");
const shareAdvances_1 = require("../../lib/shareAdvances");
const ship_1 = require("../../lib/ship");
/** What a project that's done brings, and each part joining its ship. */
const getRules = (game) => [
    // Before the city looks for something else to build, by what has been done.
    new BulidingComplete_1.default('civ4-projects:city/building-complete/project', new Priorities_1.High(), new Criterion_1.default((cityBuild, built) => built instanceof Project_1.default), new Effect_1.default((cityBuild, built) => {
        const project = built;
        game.extension(ProjectRegistry_1.projectsDone).register(project);
        game.engine.emit('project:completed', project, cityBuild.city());
        if (project instanceof Projects_1.ApolloProgramme) {
            (0, ship_1.shipFor)(project.player(), game);
        }
        if (project instanceof Projects_1.Internet) {
            (0, shareAdvances_1.shareEverything)(game);
        }
    })),
    new BulidingComplete_1.default('civ4-projects:city/building-complete/part', new Priorities_1.High(), new Criterion_1.default((cityBuild, built) => built instanceof Part_1.default), new Effect_1.default((cityBuild, built) => (0, ship_1.shipFor)(cityBuild.city().player(), game).add(built))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-complete.js.map