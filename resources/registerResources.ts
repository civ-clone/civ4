import { instance as availableTerrainFeatureRegistryInstance } from '@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry';
import { resourceTable } from './resourceTable';

availableTerrainFeatureRegistryInstance.register(
  ...resourceTable.map(({ resource }) => resource)
);
