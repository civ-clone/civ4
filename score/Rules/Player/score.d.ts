import { ScoreGame } from '../../lib/score';
import Rank from '@civ-clone/core-power/Rules/Rank';
import Score from '@civ-clone/core-score/Rules/Score';
/** A score is a share of the world's people, its land, its advances and its wonders, and it's what players are ranked by. */
export declare const getRules: (game: ScoreGame) => (Rank | Score)[];
export default getRules;
