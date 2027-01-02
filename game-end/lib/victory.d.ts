import { ScoreGame } from '../../score/lib/score';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export type VictoryGame = ScoreGame &
  Pick<Game, 'extension' | 'players' | 'playerWorlds' | 'rules'>;
/** Who could win: every civilization that's still in the game. */
export declare const contenders: ({
  players,
  rules,
}: Pick<Game, 'players' | 'rules'>) => Player[];
/** What somebody has to have to dominate the world, in percent: most of its land, and far more of its people than anybody else. */
export declare const dominationNeeds: (game: VictoryGame) => {
  land: number;
  people: number;
};
/** What `player` has of each, in percent. */
export declare const dominationOf: (
  player: Player,
  game: VictoryGame
) => {
  land: number;
  people: number;
};
export declare const dominates: (player: Player, game: VictoryGame) => boolean;
/** How many of `player`'s cities are legends, of the three it takes to win. */
export declare const legendsOf: (player: Player, game: VictoryGame) => number;
export declare const winsByCulture: (
  player: Player,
  game: VictoryGame
) => boolean;
/** Who has the best score once the last turn's been played, or nobody before that. */
export declare const bestAtTheEnd: (
  turn: number,
  game: VictoryGame
) => Player | null;
/** Whether everybody else with a city left serves `player`, and somebody does. */
export declare const rulesAll: (player: Player, game: Game) => boolean;
