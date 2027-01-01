"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const features = require("./TerrainFeatures");
const AvailableTerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry");
const TerrainRegistry_1 = require("@civ-clone/core-terrain/TerrainRegistry");
const terrainTable_1 = require("./terrainTable");
TerrainRegistry_1.instance.register(...terrainTable_1.terrainTable.map(({ terrain }) => terrain));
AvailableTerrainFeatureRegistry_1.instance.register(...Object.values(features));
//# sourceMappingURL=registerTerrains.js.map