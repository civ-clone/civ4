import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** Whether `player` and `other` are at war: nothing they've agreed stops them fighting, as nothing does barbarians. */
export const areEnemies = (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
): boolean =>
  player !== other &&
  (isBarbarian(player) ||
    isBarbarian(other) ||
    !hasTreatyLevel(
      { interactionRegistry: interactions },
      player,
      other,
      TreatyLevel.Ceasefire
    ));

export default areEnemies;
