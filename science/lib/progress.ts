import Advance from '@civ-clone/core-science/Advance';
import Cost from '@civ-clone/core-science/Rules/Cost';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Research } from '../Yields';
import { advanceProgress } from '../AdvanceProgress';

type ProgressGame = Pick<Game, 'extension' | 'playerResearch' | 'rules'>;

/** What `player` has still to find out of `advance`. */
export const leftOf = (
  player: Player,
  advance: typeof Advance,
  game: ProgressGame
): number => {
  const research = game.playerResearch.getByPlayer(player),
    [cost] = game.rules.process(Cost, advance, research) as number[],
    found =
      research.researching() === advance
        ? research.progress().value()
        : game.extension(advanceProgress).getByPlayer(player)?.of(advance) ?? 0;

  return Math.max(0, Math.ceil(cost - found));
};

/** `player` finds out as much more of `advance`, whether or not they're at it, and knows it if that's all there is. */
export const findOut = (
  player: Player,
  advance: typeof Advance,
  amount: number,
  game: ProgressGame,
  source: string
): void => {
  const research = game.playerResearch.getByPlayer(player);

  if (research.researching() === advance) {
    // Its price may have come down since their turn began.
    research
      .cost()
      .set((game.rules.process(Cost, advance, research) as number[])[0]);
    research.add(new Research(amount, source));

    return;
  }

  if (amount >= leftOf(player, advance, game)) {
    research.addAdvance(advance);

    return;
  }

  const progress = game.extension(advanceProgress).forPlayer(player);

  progress.set(advance.name, progress.of(advance) + amount);
};
