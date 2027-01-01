import BuildOverflow from '@civ-clone/core-city-build/Rules/BuildOverflow';
import BuildingCancelled from '@civ-clone/core-city-build/Rules/BulidingCancelled';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import { Production } from '../../Yields';
import ProductionChanged from '@civ-clone/core-city-build/Rules/ProductionChanged';
import Yield from '@civ-clone/core-yield/Yield';
type ProductionGame = Pick<
  Game,
  | 'cities'
  | 'cityBuilds'
  | 'cityImprovements'
  | 'extension'
  | 'playerResearch'
  | 'rules'
>;
/** What a turn's production does, in Civilization IV: it goes into what the city is building, or is kept for the next thing. */
export declare const produce: (
  game: ProductionGame
) => (production: Production, city: City, yields: Yield[]) => void;
export declare const getRules: (
  game: ProductionGame
) => (
  | BuildOverflow
  | BuildingCancelled
  | BuildingComplete
  | Captured
  | Destroyed
  | ProductionChanged
)[];
export default getRules;
