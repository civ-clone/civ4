import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import FeatureCleared from '../../../improvements/Rules/FeatureCleared';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { apart } from '../../../world/lib/apart';
import { builds } from '../../../tables/builds';
import { cityWorks } from '../../CityWorks';
import { defines } from '../../../tables/defines';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/** What each thing that can be cleared is worth, beside the city. */
const worth = new Map<string, number>(
  builds
    .flatMap(({ featureStructs = [] }) => featureStructs)
    .map(({ featureType, production = 0 }): [string, number] => [
      featureType,
      production,
    ])
    .sort(([, a], [, b]) => a - b)
);

/** How much less it's worth with each tile beyond the second from the city. */
const LOST_BY_TILE = 5,
  NEAR = 2;

/** What a city `distance` away gets out of clearing `feature`, by who holds the land it's on. */
export const productionFrom = (
  feature: string,
  distance: number,
  isOurs: boolean
): number => {
  const made = Math.floor(
    (((worth.get(feature) ?? 0) - Math.max(0, distance - NEAR) * LOST_BY_TILE) *
      defines.BASE_FEATURE_PRODUCTION_PERCENT) /
      100
  );

  return Math.max(
    0,
    isOurs
      ? made
      : Math.floor(
          (made * defines.DIFFERENT_TEAM_FEATURE_PRODUCTION_PERCENT) / 100
        )
  );
};

/** The wood goes to the city that works the tile, or else to the nearest of whoever cleared it. */
export const getRules = (
  game: Pick<Game, 'cities' | 'extension' | 'workedTiles'>
): FeatureCleared[] => [
  new FeatureCleared(
    'civ4-city:tile/feature-cleared/production',
    new Effect((tile: Tile, feature: string, by: Player | null): void => {
      if (by === null) {
        return;
      }

      const distanceOf = (city: City): number =>
          apart(tile, city.tile()).distance,
        city =
          game.workedTiles.getByTile(tile)?.city() ??
          [...game.cities.getByPlayer(by)].sort(
            (a, b) => distanceOf(a) - distanceOf(b)
          )[0];

      if (city === undefined) {
        return;
      }

      const made = productionFrom(
        feature,
        distanceOf(city),
        holderOf(tile) === by
      );

      if (made > 0) {
        game.extension(cityWorks).forCity(city).addSpare(made);
      }
    })
  ),
];

export default getRules;
