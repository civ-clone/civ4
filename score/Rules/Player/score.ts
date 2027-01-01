import { ScoreGame, TERMS, scoreOf, runningScore } from '../../lib/score';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import Score from '@civ-clone/core-score/Rules/Score';

/** A score is a share of the world's people, its land, its advances and its wonders, and it's what players are ranked by. */
export const getRules = (game: ScoreGame): (Rank | Score)[] => [
  ...TERMS.map(
    (term) =>
      new Score(
        `civ4-score:player/score/${term}`,
        new Effect((player: Player) => ({
          term,
          value: scoreOf(player, game)[term],
        }))
      )
  ),
  new Rank(
    'civ4-score:player/rank',
    new Effect((player: Player): number => runningScore(player, game))
  ),
];

export default getRules;
