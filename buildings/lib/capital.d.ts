import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type CapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'extension' | 'rules'
>;
/** The Palace of a player who has lost theirs with its city goes up at once in the best they have left. */
export declare const moveCapital: (player: Player, game: CapitalGame) => void;
export default moveCapital;
