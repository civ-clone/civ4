"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const weapons_1 = require("../../lib/weapons");
const buildingTable_1 = require("../../../buildings/buildingTable");
const projectTable_1 = require("../../../projects/projectTable");
const unitTable_1 = require("../../../unit/unitTable");
const shelters = projectTable_1.projectTable
    .filter(({ entry }) => entry.allowsNukes)
    .map(({ entry }) => entry.everyoneSpecialBuilding), 
/** What nobody can make until somebody has carried out the Manhattan Project, and anybody can once they have. */
waiting = [
    ...unitTable_1.unitTable
        .filter(({ entry }) => entry.nukeRange !== undefined)
        .map(({ unit }) => unit),
    ...buildingTable_1.buildingTable
        .filter(({ entry }) => entry.specialBuildingType !== undefined &&
        shelters.includes(entry.specialBuildingType))
        .map(({ building }) => building),
];
const getRules = (game) => waiting.map((item) => new Build_1.Build(`civ4-nuclear:city/build/allowed/${item.name}`, item, new Criterion_1.default((city, BuildItem) => BuildItem === item), new Effect_1.default(() => new Criterion_1.default(() => (0, weapons_1.areAllowed)(game)))));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map