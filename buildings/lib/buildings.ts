import { KnownBuilding, buildingCalled, knownBuilding } from '../buildingTable';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { advanceOf } from '../../science/advanceTable';
import { civilizationOf } from '../../civilizations/civilizationTable';
import { BuildingClassEntry } from '../../tables/buildingClasses';
import { BuildingEntry } from '../../tables/buildings';

export type BuildingsGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'playerResearch'
>;

/** The version of a class of building that `player`'s civilization builds, or nothing if it has none. */
export const versionFor = (
  player: Player,
  kind: BuildingClassEntry
): KnownBuilding | null => {
  const civilization = civilizationOf(player);

  return civilization?.noBuildings?.includes(kind.key)
    ? null
    : buildingCalled(
        civilization?.buildings?.[kind.key] ?? kind.defaultBuilding
      );
};

/** Whether `player` has learnt what ends `entry`'s use. */
export const isObsolete = (
  { obsoleteTech }: BuildingEntry,
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean =>
  obsoleteTech !== undefined &&
  playerResearch.getByPlayer(player).completed(advanceOf(obsoleteTech));

/** What stands in `city`, whether or not it's still any use. */
export const buildingsIn = (
  city: City,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
): KnownBuilding[] =>
  cityImprovements
    .getByCity(city)
    .map((building: CityImprovement) => knownBuilding(building))
    .filter((known): known is KnownBuilding => known !== null);

/** What in `city` still does what it's for. */
export const workingIn = (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): KnownBuilding[] =>
  buildingsIn(city, game).filter(
    ({ entry }) => !isObsolete(entry, city.player(), game)
  );

/** The same of everything `player` has, wherever it stands. */
export const workingFor = (
  player: Player,
  game: BuildingsGame
): KnownBuilding[] =>
  game.cities.getByPlayer(player).flatMap((city) => workingIn(city, game));

/** How many of a class of building `player` has, working or not. */
export const countOf = (
  player: Player,
  key: string,
  { cities, cityImprovements }: Pick<Game, 'cities' | 'cityImprovements'>
): number =>
  cities
    .getByPlayer(player)
    .filter((city) =>
      buildingsIn(city, { cityImprovements }).some(
        ({ kind }) => kind.key === key
      )
    ).length;
