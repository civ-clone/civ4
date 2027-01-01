"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const AvailableTerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry");
const resourceTable_1 = require("./resourceTable");
AvailableTerrainFeatureRegistry_1.instance.register(...resourceTable_1.resourceTable.map(({ resource }) => resource));
//# sourceMappingURL=registerResources.js.map