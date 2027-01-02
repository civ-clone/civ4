import { Game } from '@civ-clone/core-game';
import GameResult from '@civ-clone/core-turn-based-game/GameResult';
import Player from '@civ-clone/core-player/Player';
export type ScoreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'cityImprovements'
  | 'difficulty'
  | 'extension'
  | 'gameResult'
  | 'landMasses'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'units'
>;
/** What a score is made of. */
export declare const TERMS: readonly [
  'citizens',
  'land',
  'advances',
  'wonders'
];
export type Term = (typeof TERMS)[number];
type Amounts = {
  [term in Term]: number;
};
/** How many tiles of land `player` holds. */
export declare const landOf: (
  player: Player,
  { cities }: Pick<Game, 'cities'>
) => number;
/** And how many people. */
export declare const peopleOf: (
  player: Player,
  { cities, cityGrowth }: Pick<Game, 'cities' | 'cityGrowth'>
) => number;
/** The same as they count to a score, or to having most of the world: half of a vassal's are whoever's they serve. */
export declare const landCounted: (
  player: Player,
  game: Pick<Game, 'cities' | 'extension'>
) => number;
export declare const peopleCounted: (
  player: Player,
  game: Pick<Game, 'cities' | 'cityGrowth' | 'extension'>
) => number;
/**
 * Each part of `player`'s score, by the share they have of all there is. Once the game's over it's worth more the harder
 *  it was, and whoever won has their share counted of what there'd usually be by then, so the sooner the better. With
 *  `result` `null` it's as it stands, as if the game were still on. Nobody who's out has any.
 */
export declare const scoreOf: (
  player: Player,
  game: ScoreGame,
  result?: GameResult | null
) => Amounts;
/** All of it together. */
export declare const totalScore: (player: Player, game: ScoreGame) => number;
/** And as it stands, which is what players are ranked by, whether or not the game's been won. */
export declare const runningScore: (player: Player, game: ScoreGame) => number;
export default scoreOf;
