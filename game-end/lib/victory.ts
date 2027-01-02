import {
  ScoreGame,
  landCounted,
  peopleCounted,
  peopleOf,
  runningScore,
} from '../../score/lib/score';
import { Game } from '@civ-clone/core-game';
import { masterOf } from '../../vassals/lib/vassals';
import Player from '@civ-clone/core-player/Player';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { cultureLevels } from '../../tables/cultureLevels';
import { currentWorld } from '../../world/lib/currentWorld';
import { gameTurns } from '../../game-year/lib/calendar';
import { levelOf } from '../../culture/lib/cityCulture';
import { victories } from '../../tables/victories';

export type VictoryGame = ScoreGame &
  Pick<Game, 'extension' | 'players' | 'playerWorlds' | 'rules'>;

const victory = (name: string) => victories.find(({ key }) => key === name)!,
  cultural = victory('Cultural'),
  domination = victory('Domination'),
  legendary = cultureLevels.findIndex(
    ({ key }) => key === cultural.cityCulture
  );

/** Who could win: every civilization that's still in the game. */
export const contenders = ({
  players,
  rules,
}: Pick<Game, 'players' | 'rules'>): Player[] =>
  civilizations(players.entries(), rules);

/** What somebody has to have to dominate the world, in percent: most of its land, and far more of its people than anybody else. */
export const dominationNeeds = (
  game: VictoryGame
): { land: number; people: number } => {
  const everybody = game.players
      .entries()
      .reduce((total, player) => total + peopleOf(player, game), 0),
    [, next = 0] = contenders(game)
      .map((player) => peopleCounted(player, game))
      .sort((a, b) => b - a),
    // All there have ever been, as the more there were the less each could come to have.
    began = civilizations(
      game.playerWorlds.entries().map((world) => world.player()),
      game.rules
    ).length;

  return {
    land: Math.max(
      domination.landPercent! - began * 2,
      domination.minLandPercent!
    ),
    people:
      everybody === 0
        ? 100
        : Math.min(
            100,
            Math.floor((next * 100) / everybody) +
              domination.populationPercentLead!
          ),
  };
};

/** What `player` has of each, in percent. */
export const dominationOf = (
  player: Player,
  game: VictoryGame
): { land: number; people: number } => {
  const everybody = game.players
      .entries()
      .reduce((total, each) => total + peopleOf(each, game), 0),
    land =
      currentWorld(game.landMasses)
        ?.entries()
        .filter((tile) => tile.isLand()).length ?? 0;

  return {
    land: (100 * landCounted(player, game)) / Math.max(1, land),
    people: (100 * peopleCounted(player, game)) / Math.max(1, everybody),
  };
};

export const dominates = (player: Player, game: VictoryGame): boolean => {
  const has = dominationOf(player, game),
    needs = dominationNeeds(game);

  return has.land >= needs.land && has.people >= needs.people;
};

/** How many of `player`'s cities are legends, of the three it takes to win. */
export const legendsOf = (player: Player, game: VictoryGame): number =>
  game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed() && levelOf(city, game) >= legendary)
    .length;

export const winsByCulture = (player: Player, game: VictoryGame): boolean =>
  legendsOf(player, game) >= cultural.numCultureCities!;

/** Who has the best score once the last turn's been played, or nobody before that. */
export const bestAtTheEnd = (turn: number, game: VictoryGame): Player | null =>
  turn < gameTurns
    ? null
    : contenders(game)
        .map((player): [Player, number] => [player, runningScore(player, game)])
        .sort(([, one], [, other]) => other - one)[0]?.[0] ?? null;

/** Whether everybody else with a city left serves `player`, and somebody does. */
export const rulesAll = (player: Player, game: Game): boolean => {
  const others = contenders(game).filter(
    (other) => other !== player && game.cities.getByPlayer(other).length > 0
  );

  return (
    others.length > 0 &&
    others.every((other) => masterOf(other, game) === player)
  );
};
