import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { askPerson } from '../../lib/sessions';
import { isComputer } from '../../../diplomacy/lib/isComputer';

/** People are asked at the start of their turn for what a council wants of them. Nothing here waits for an answer. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-councils:player/turn-start/ask',
    new Priority(new Low().value() + 3),
    new Criterion((player: Player): boolean => !isComputer(player, game)),
    new Effect((player: Player): void => {
      askPerson(player, game).catch(console.error);
    })
  ),
];

export default getRules;
