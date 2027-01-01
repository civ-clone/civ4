import { CombatGame } from '../../lib/modifiers';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import { Game } from '@civ-clone/core-game';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
/** Battles fought a round at a time, each unit with a hundred hit points. */
export declare const getRules: (
  game: CombatGame & Pick<Game, 'interactions' | 'rules' | 'units'>
) => (CombatResolver | UnitYield)[];
export default getRules;
