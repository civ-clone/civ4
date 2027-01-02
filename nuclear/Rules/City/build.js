"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const weapons_1 = require("../../lib/weapons");
const inForce_1 = require("../../../councils/lib/inForce");
const buildingTable_1 = require("../../../buildings/buildingTable");
const projectTable_1 = require("../../../projects/projectTable");
const unitTable_1 = require("../../../unit/unitTable");
const ways = projectTable_1.projectTable.filter(({ entry }) => entry.allowsNukes), shelters = ways.map(({ entry }) => entry.everyoneSpecialBuilding), weapons = unitTable_1.unitTable
    .filter(({ entry }) => entry.nukeRange !== undefined)
    .map(({ unit }) => unit), 
/** What nobody can make until somebody has carried out the Manhattan Project, and anybody can once they have. */
waiting = [
    ...weapons,
    ...buildingTable_1.buildingTable
        .filter(({ entry }) => entry.specialBuildingType !== undefined &&
        shelters.includes(entry.specialBuildingType))
        .map(({ building }) => building),
], 
/** What nobody can while the United Nations has it that there are to be no more of them. */
banned = [
    ...weapons,
    ...ways.map(({ item }) => item),
];
const allowedOnly = (name, item, isAllowed) => new Build_1.Build(`civ4-nuclear:city/build/${name}/${item.name}`, item, new Criterion_1.default((city, BuildItem) => BuildItem === item), new Effect_1.default(() => new Criterion_1.default(isAllowed)));
const getRules = (game) => [
    ...waiting.map((item) => allowedOnly('allowed', item, () => (0, weapons_1.areKnown)(game))),
    ...banned.map((item) => allowedOnly('not-banned', item, () => !(0, inForce_1.areNuclearWeaponsBanned)(game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map