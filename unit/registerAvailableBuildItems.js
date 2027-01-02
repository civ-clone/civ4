"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
const training_1 = require("./lib/training");
const unitTable_1 = require("./unitTable");
/** What a city can be asked to train. */
exports.buildItems = unitTable_1.unitTable.filter(training_1.isTrained).map(({ unit }) => unit);
AvailableCityBuildItemsRegistry_1.instance.register(...exports.buildItems);
//# sourceMappingURL=registerAvailableBuildItems.js.map