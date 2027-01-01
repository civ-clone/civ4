import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { noteCivilizations } from '../../lib/ever';

/** The United Nations want only that there have been enough civilizations. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-buildings:player/turn-start/note-civilizations',
    new Effect((): void => noteCivilizations(game))
  ),
];

export default getRules;
