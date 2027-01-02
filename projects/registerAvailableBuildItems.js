"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
const projectTable_1 = require("./projectTable");
/**
 * What a city can be asked to carry out. Not, until there are nuclear weapons, what lets everybody have them or guards
 *  against them.
 */
exports.buildItems = [
    ...projectTable_1.projectTable.filter(({ entry }) => !entry.allowsNukes && entry.nukeInterception === undefined),
    ...projectTable_1.partTable,
].map(({ item }) => item);
AvailableCityBuildItemsRegistry_1.instance.register(...exports.buildItems);
//# sourceMappingURL=registerAvailableBuildItems.js.map