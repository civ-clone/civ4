import { Game } from '@civ-clone/core-game';
import { CombatGame } from '../../lib/modifiers';
import DefenderRank from '@civ-clone/core-unit/Rules/DefenderRank';
import Strength from '@civ-clone/core-unit/Rules/Strength';
/**
 * What two units fight at: each what it has left of its strength, the defender's with everything that helps and hinders
 *  either of them. And which of those on a tile defends it: the one best able to against this attacker, and with the
 *  least aboard to lose.
 */
export declare const getRules: (
  game: CombatGame & Pick<Game, 'interactions'>
) => (DefenderRank | Strength)[];
export default getRules;
