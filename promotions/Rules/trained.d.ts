import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../tables/units';
/** What `city` teaches a unit as it trains it: by what's there and what its player has elsewhere. */
export declare const taughtIn: (
  city: City,
  entry: UnitEntry,
  game: Game
) => number;
/** Gives `unit` what it has from `city`, which has made it: no more than `most` says of what that teaches. */
export declare const teach: (
  unit: Unit,
  city: City,
  game: Game,
  most?: (experience: number) => number
) => void;
/** What units have from the city they were trained in. */
export declare const getRules: (game: Game) => BuildingComplete[];
export default getRules;
