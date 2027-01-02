import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { warm } from '../../lib/globalWarming';

/** The world warms as a turn ends, by what its cities and its wars have done to it. */
export const getRules = (game: Game): End[] => [
  new End(
    'civ4-nature:turn/end/global-warming',
    new Effect((): void => warm(game))
  ),
];

export default getRules;
