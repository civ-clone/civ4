import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How strong `player` is thought to be: by their units, what they've built and learnt for war, and half their people. */
export declare const powerOf: (
  player: Player,
  game: Pick<
    Game,
    'cities' | 'cityGrowth' | 'cityImprovements' | 'playerResearch' | 'units'
  >
) => number;
export default powerOf;
