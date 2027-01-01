import { KnownBuilding } from '../buildingTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { BuildingClassEntry } from '../../tables/buildingClasses';
import { BuildingEntry } from '../../tables/buildings';
export type BuildingsGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'playerResearch'
>;
/** The version of a class of building that `player`'s civilization builds, or nothing if it has none. */
export declare const versionFor: (
  player: Player,
  kind: BuildingClassEntry
) => KnownBuilding | null;
/** Whether `player` has learnt what ends `entry`'s use. */
export declare const isObsolete: (
  { obsoleteTech }: BuildingEntry,
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
/** What stands in `city`, whether or not it's still any use. */
export declare const buildingsIn: (
  city: City,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
) => KnownBuilding[];
/** What in `city` still does what it's for. */
export declare const workingIn: (
  city: City,
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => KnownBuilding[];
/** The same of everything `player` has, wherever it stands. */
export declare const workingFor: (
  player: Player,
  game: BuildingsGame
) => KnownBuilding[];
/** How many of a class of building `player` has, working or not. */
export declare const countOf: (
  player: Player,
  key: string,
  { cities, cityImprovements }: Pick<Game, 'cities' | 'cityImprovements'>
) => number;
