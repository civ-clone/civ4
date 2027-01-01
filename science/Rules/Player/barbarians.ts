import { CostContext, listPrice } from '../../lib/cost';
import {
  StrategyNote,
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { advanceTable } from '../../advanceTable';
import { barbarianLearning } from '../../lib/barbarianLearning';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** How far they've got with each advance, by its key. */
type Learning = { [key: string]: number };

/**
 * Barbarians research nothing, but pick up what others know, a little each turn, and sooner the more of them know it.
 */
export const getRules = (
  game: CostContext & Pick<Game, 'strategyNotes'>
): TurnStart[] => [
  new TurnStart(
    'civ4-science:player/turn-start/barbarians-learn',
    new High(),
    new Criterion(isBarbarian),
    new Effect((player: Player): void => {
      const key = generateKey('civ4-science:learning', player),
        learning: Learning = {
          ...game.strategyNotes.getByKey<Learning>(key)?.value(),
        },
        research = game.playerResearch.getByPlayer(player);

      advanceTable
        .filter(
          ({ advance, entry }) => !entry.repeat && !research.completed(advance)
        )
        .forEach(({ advance, entry }) => {
          const percent = barbarianLearning(advance, game);

          if (percent === 0) {
            return;
          }

          const price = listPrice(advance, player, game),
            learnt =
              (learning[entry.key] ?? 0) + Math.floor((price * percent) / 100);

          if (learnt < price) {
            learning[entry.key] = learnt;

            return;
          }

          delete learning[entry.key];
          research.addAdvance(advance);
        });

      game.strategyNotes.replace(new StrategyNote(key, learning));
    })
  ),
];

export default getRules;
