import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Player from '@civ-clone/core-player/Player';
/** Every war there has been between `player` and `other`, over or not. */
export declare const warsBetween: (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
) => Interaction[];
export default warsBetween;
