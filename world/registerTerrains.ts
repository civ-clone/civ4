import * as features from './TerrainFeatures';
import { instance as availableTerrainFeatureRegistryInstance } from '@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry';
import { instance as terrainRegistryInstance } from '@civ-clone/core-terrain/TerrainRegistry';
import { terrainTable } from './terrainTable';

terrainRegistryInstance.register(...terrainTable.map(({ terrain }) => terrain));
availableTerrainFeatureRegistryInstance.register(...Object.values(features));
