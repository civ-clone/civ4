"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.buildRequirements = void 0;
const advanceTable_1 = require("../science/advanceTable");
const Projects_1 = require("./Projects");
const Part_1 = require("@civ-clone/core-spaceship/Part");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const advanceTable_2 = require("../science/advanceTable");
const projectTable_1 = require("./projectTable");
const costOf = (key) => (0, advanceTable_1.knownAdvance)((0, advanceTable_2.advanceOf)(key)).entry.cost;
/**
 * The advance each needs, as the entries `deriveBuildRules` makes rules from. The parts that can be had soonest first, as
 *  computer players go for space once they could learn the first's.
 */
exports.buildRequirements = [
    ...projectTable_1.projectTable,
    ...[...projectTable_1.partTable].sort((a, b) => costOf(a.entry.techPrereq) - costOf(b.entry.techPrereq)),
].map(({ entry, item }) => new Requirement_1.Requirement({
    id: `civ4-projects:city/build/requires-advance/${item.name}`,
    subject: item,
    relation: 'requires',
    targets: [(0, advanceTable_2.advanceOf)(entry.techPrereq)],
    range: 'player',
}));
/** What `Rules/City/build` says of every part, for the Civilopedia and for computer players. */
exports.describedRequirements = [
    new Requirement_1.Requirement({
        id: 'civ4-projects:city/build/programme',
        subject: Part_1.default,
        relation: 'requires',
        targets: [Projects_1.ApolloProgramme],
        range: 'player',
    }),
];
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map