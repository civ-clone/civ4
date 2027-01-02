import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { KnownBuilding } from '../../buildings/buildingTable';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * How much good `building` would do `city`, which makes `yields`: by what the table says it gives, each thing in
 *  proportion to what the city has for it to work on. Ours, as rough as the other games'.
 */
export declare const buildingWorth: (
  city: City,
  { entry, limit }: KnownBuilding,
  yields: Yield[],
  game: Game
) => number;
/** The same, less where it costs the city more to build. */
export declare const buildingScore: (
  city: City,
  known: KnownBuilding,
  yields: Yield[],
  game: Game
) => number;
