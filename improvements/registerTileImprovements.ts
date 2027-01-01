import * as tileImprovements from './TileImprovements';
import { instance as availableTileImprovementRegistryInstance } from '@civ-clone/core-tile-improvement/AvailableTileImprovementRegistry';

availableTileImprovementRegistryInstance.register(
  ...Object.values(tileImprovements)
);
