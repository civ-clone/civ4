import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type PowerGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'playerResearch' | 'units'
>;
/** How strong `player` is thought to be: by their units, what they've built and learnt for war, and half their people. */
export declare const powerOf: (player: Player, game: PowerGame) => number;
/** How well off `player` is thought to be: by all they have and know, two for each of their people, and their land. */
export declare const assetsOf: (player: Player, game: PowerGame) => number;
export default powerOf;
