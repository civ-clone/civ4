import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';

/** How much of `advance` barbarians learn in a turn, in percent, by how many of the civilizations know it: none until enough do. */
export const barbarianLearning = (
  advance: typeof Advance,
  {
    playerResearch,
    players,
    rules,
  }: Pick<Game, 'playerResearch' | 'players' | 'rules'>
): number => {
  const all = civilizations(players.entries(), rules),
    knowing = all.filter((player) =>
      playerResearch.getByPlayer(player).completed(advance)
    );

  return Math.floor(
    (defines.BARBARIAN_FREE_TECH_PERCENT * knowing.length) /
      Math.max(1, all.length)
  );
};

export default barbarianLearning;
