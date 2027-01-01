"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const buildingTable_1 = require("./buildingTable");
const projects_1 = require("../tables/projects");
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
/**
 * What a city can be asked to build. Not what comes of a great person or a religion's founding, which costs nothing and
 *  isn't built; nor, until there are religions and projects, what needs one of those.
 */
exports.buildItems = buildingTable_1.buildingTable
    .filter(({ entry }) => entry.cost > 0 &&
    entry.prereqReligion === undefined &&
    entry.religionType === undefined &&
    !entry.stateReligion &&
    !projects_1.projects.some(({ everyoneSpecialBuilding }) => everyoneSpecialBuilding !== undefined &&
        everyoneSpecialBuilding === entry.specialBuildingType))
    .map(({ building }) => building);
AvailableCityBuildItemsRegistry_1.instance.register(...exports.buildItems);
//# sourceMappingURL=registerAvailableBuildItems.js.map