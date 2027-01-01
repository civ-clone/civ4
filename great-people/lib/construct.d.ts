import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** What `unit` could put up in the city it's in, if that's its player's. Not a corporation's headquarters yet. */
export declare const buildingsFor: (
  unit: Unit,
  game: Pick<Game, 'cities' | 'rules'>
) => (typeof CityImprovement)[];
/** `unit` puts up `building`, and is used up by it. */
export declare const construct: (
  unit: Unit,
  building: typeof CityImprovement,
  game: Pick<Game, 'cities' | 'engine' | 'rules'>
) => boolean;
