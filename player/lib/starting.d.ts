import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** What `player` knows from the start: what their civilization does, and what the game's level gives everybody, or its computer players. */
export declare const startingAdvances: (
  player: Player,
  { clients, difficulty }: Pick<Game, 'clients' | 'difficulty'>
) => (typeof Advance)[];
/**
 * Who `player` starts with: Settlers, and some to defend them, to work and to explore, each the best they know of. Computer
 *  players have more of each at the harder levels.
 */
export declare const startingUnits: (
  player: Player,
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => (typeof Unit)[];
export default startingUnits;
