import { featureEntry, terrainEntry } from '../terrainTable';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { defines } from '../../tables/defines';
import { isHill } from './onTile';

type DefenceGame = Pick<Game, 'terrainFeatures'>;

/** What `tile`'s woods give whoever defends it, or its ground where nothing grows, in percent. */
export const landDefence = (
  tile: Tile,
  { terrainFeatures }: DefenceGame
): number => {
  const growing = terrainFeatures
    .getByTerrain(tile.terrain())
    .map(featureEntry)
    .find((entry) => entry !== null);

  return (
    (growing ? growing.defense : terrainEntry(tile.terrain())?.defense) ?? 0
  );
};

/** What its hill does. */
export const hillDefence = (
  tile: Tile,
  { terrainFeatures }: DefenceGame
): number => (isHill(tile, terrainFeatures) ? defines.HILLS_EXTRA_DEFENSE : 0);
