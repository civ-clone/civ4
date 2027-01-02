import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Struck from '../../../nuclear/Rules/Struck';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../../tables/defines';
import { tireAnywhere } from '../../lib/tire';

/** A nuclear weapon tires everybody it's used on, and its player's own people four times as much, wherever it was. */
export const getRules = (game: Game): Struck[] => [
  new Struck(
    'civ4-war-weariness:unit/struck',
    new Effect((unit: Unit, tile: Tile, victims: Player[]): void =>
      victims.forEach((victim) => {
        tireAnywhere(victim, unit.player(), defines.WW_HIT_BY_NUKE, game);
        tireAnywhere(
          unit.player(),
          victim,
          defines.WW_ATTACKED_WITH_NUKE,
          game
        );
      })
    )
  ),
];

export default getRules;
