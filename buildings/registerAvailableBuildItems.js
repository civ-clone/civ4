"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const buildingTable_1 = require("./buildingTable");
const projects_1 = require("../tables/projects");
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
/**
 * What a city can be asked to build. Not what comes of a great person or a religion's founding, which costs nothing and
 *  isn't built; nor, until the Manhattan Project can be carried out, what needs it.
 */
exports.buildItems = buildingTable_1.buildingTable
    .filter(({ entry }) => entry.cost > 0 &&
    // Nobody has anything to ask of whoever has the Apostolic Palace yet.
    !entry.stateReligion &&
    !projects_1.projects.some(({ everyoneSpecialBuilding }) => everyoneSpecialBuilding !== undefined &&
        everyoneSpecialBuilding === entry.specialBuildingType))
    .map(({ building }) => building);
AvailableCityBuildItemsRegistry_1.instance.register(...exports.buildItems);
//# sourceMappingURL=registerAvailableBuildItems.js.map