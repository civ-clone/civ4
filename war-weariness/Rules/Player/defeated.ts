import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { warWeariness } from '../../WarWeariness';

/** There's nobody left to be tired, or to be tired of. */
export const getRules = (game: Game): Defeated[] => [
  new Defeated(
    'civ4-war-weariness:player/defeated',
    new Effect((player: Player): void =>
      game.extension(warWeariness).forget(player)
    )
  ),
];

export default getRules;
