import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { sit } from '../../lib/sessions';

/** The councils sit between turns, before anybody's found to have won by what they decide. */
export const getRules = (game: Game): End[] => [
  new End('civ4-councils:turn/end/sit', new Effect((): void => sit(game))),
];

export default getRules;
