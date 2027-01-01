import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Player from '@civ-clone/core-player/Player';
import { War } from '@civ-clone/library-diplomacy/Declarations';

/** Every war there has been between `player` and `other`, over or not. */
export const warsBetween = (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
): Interaction[] =>
  interactions
    .getByPlayers(player, other)
    .filter((interaction) => interaction instanceof War);

export default warsBetween;
