import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { shareEverything } from '../../lib/shareAdvances';

/** Whoever has the Internet learns what those they've met since knew already. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-projects:player/turn-start/share',
    new Effect((): void => shareEverything(game))
  ),
];

export default getRules;
