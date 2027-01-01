import {
  BaseYield,
  Yield as UnitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import { KnownUnit } from '../../unitTable';
import { Game } from '@civ-clone/core-game';
/**
 * A unit has one strength, which it attacks and defends at: nothing for one that only defends, or the other way about
 *  for what never fights.
 */
export declare const baseStats: ({
  entry: { airCombat, combat, moves, onlyDefensive },
}: KnownUnit) => [
  attack: number,
  defence: number,
  movement: number,
  visibility: number
];
export declare const getRules: (
  game: Pick<Game, 'terrainFeatures' | 'transports' | 'unitImprovements'>
) => (UnitYield | BaseYield)[];
export default getRules;
