import { featureEntry, terrainEntry } from '../../../world/terrainTable';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { apart } from '../../../world/lib/apart';
import { defines } from '../../../tables/defines';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

export const getRules = ({
  cities,
  landMasses,
  terrainFeatures,
}: Pick<Game, 'cities' | 'landMasses' | 'terrainFeatures'>): CanFoundCity[] => [
  new CanFoundCity(
    'civ4-city:tile/can-found-city/ground',
    new Effect((tile: Tile): boolean => {
      const ground = terrainEntry(tile.terrain());

      return (
        tile.isLand() &&
        (ground === null || ground.found === true) &&
        !terrainFeatures
          .getByTerrain(tile.terrain())
          .map(featureEntry)
          .some((growing) => growing?.noCity || growing?.impassable)
      );
    })
  ),

  new CanFoundCity(
    'civ4-city:tile/can-found-city/not-held-by-another',
    new Effect((tile: Tile, player: Player): boolean =>
      [null, player].includes(holderOf(tile))
    )
  ),

  // Nobody's city is that near, but for one across the water.
  new CanFoundCity(
    'civ4-city:tile/can-found-city/distance',
    new Effect(
      (tile: Tile): boolean =>
        !cities.some(
          (city) =>
            !city.destroyed() &&
            apart(tile, city.tile()).across <= defines.MIN_CITY_RANGE &&
            landMasses.getByTile(tile) === landMasses.getByTile(city.tile())
        )
    )
  ),
];

export default getRules;
