import { KnownBuilding } from '../../buildingTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { oneEachRules } from '@civ-clone/base-wonder/lib/oneEach';
/** Whether a building of `entry`'s may stand where `tile` is: by the sea, by a river, or on land enough. */
export declare const isValidSite: (
  { entry }: KnownBuilding,
  tile: Tile,
  game: Pick<Game, 'landMasses' | 'terrainFeatures'>
) => boolean;
/**
 * How many of each other class `player` needs in their cities to build another of `known`: a Cathedral two Temples and a
 *  second one four, but a national wonder the same however many it's asked for.
 */
export declare const classesNeeded: (
  { entry, kind, limit }: KnownBuilding,
  city: City,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'landMasses'>
) => [string, number][];
/** What a city may build, besides what each thing needs (`Requirements`). */
export declare const getRules: (game: Game) => ReturnType<typeof oneEachRules>;
export default getRules;
