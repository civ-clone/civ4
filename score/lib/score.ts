import { sharedWithMaster } from '../../vassals/lib/vassals';
import { advanceTable, knownAdvance } from '../../science/advanceTable';
import { Game } from '@civ-clone/core-game';
import GameResult from '@civ-clone/core-turn-based-game/GameResult';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { buildingClasses } from '../../tables/buildingClasses';
import { buildingsIn } from '../../buildings/lib/buildings';
import { civilizations } from '../../tables/civilizations';
import { currentWorld } from '../../world/lib/currentWorld';
import { defines } from '../../tables/defines';
import { eras } from '../../tables/eras';
import { featureEntry } from '../../world/terrainTable';
import { gameTurns } from '../../game-year/lib/calendar';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import isDefeated from '@civ-clone/base-player/lib/isDefeated';
import { levelNumbers } from '../../difficulty/level';
import { difficulties } from '../../tables/difficulties';
import { natureOf } from '../../world/Rules/Tile/yield';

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
export const TERMS = ['citizens', 'land', 'advances', 'wonders'] as const;

export type Term = (typeof TERMS)[number];

type Amounts = { [term in Term]: number };

/** What each wonder counts for, and the most a citizen eats. */
const WONDER = 5,
  CITY_TILES = 21;

const FACTORS: Amounts = {
  citizens: defines.SCORE_POPULATION_FACTOR,
  land: defines.SCORE_LAND_FACTOR,
  advances: defines.SCORE_TECH_FACTOR,
  wonders: defines.SCORE_WONDER_FACTOR,
};

const isWonder = ({
  maxGlobalInstances,
  maxPlayerInstances,
}: {
  maxGlobalInstances?: number;
  maxPlayerInstances?: number;
}): boolean =>
  maxGlobalInstances !== undefined || maxPlayerInstances !== undefined;

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

/** What everybody's taken to have at the start, so that nobody does well by stopping there: every advance that any begins with. */
const first: Amounts = {
  citizens: eras[0].startingUnitMultiplier,
  land: eras[0].startingUnitMultiplier * CITY_TILES,
  advances: sum(
    advanceTable
      .filter(({ entry }) =>
        civilizations.some(({ freeTechs }) => freeTechs?.[entry.key])
      )
      .map(({ era }) => era + 1)
  ),
  wonders: 0,
};

/** The most food there is to be had from `tile` as it lies, whether or not what grows there is cleared. */
const mostFood = (
  tile: Tile,
  { terrainFeatures }: Pick<Game, 'terrainFeatures'>
): number =>
  natureOf(tile, terrainFeatures).food +
  Math.max(
    0,
    -sum(
      terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => featureEntry(feature)?.yieldChanges?.food ?? 0)
    )
  );

const mosts = new WeakMap<World, Amounts>();

/** All there is in the world of each: who has it all has the whole of that part of a score. */
const mostIn = (world: World, game: ScoreGame): Amounts => {
  const known = mosts.get(world);

  if (known !== undefined) {
    return known;
  }

  const tiles = world.entries(),
    most: Amounts = {
      citizens: Math.floor(
        sum(
          tiles
            .filter(
              (tile) =>
                tile.isLand() ||
                tile.getNeighbours().some((beside) => beside.isLand())
            )
            .map((tile) => mostFood(tile, game))
        ) / defines.FOOD_CONSUMPTION_PER_POPULATION
      ),
      land: tiles.filter((tile) => tile.isLand()).length,
      advances: sum(advanceTable.map(({ era }) => era + 1)),
      wonders: buildingClasses.filter(isWonder).length * WONDER,
    };

  mosts.set(world, most);

  return most;
};

/** How many tiles of land `player` holds. */
export const landOf = (
  player: Player,
  { cities }: Pick<Game, 'cities'>
): number =>
  sum(
    cities
      .getByPlayer(player)
      .map(
        (city) => (heldBy(city) ?? []).filter((tile) => tile.isLand()).length
      )
  );

/** And how many people. */
export const peopleOf = (
  player: Player,
  { cities, cityGrowth }: Pick<Game, 'cities' | 'cityGrowth'>
): number =>
  sum(
    cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed())
      .map((city) => cityGrowth.getByCity(city).size())
  );

/** The same as they count to a score, or to having most of the world: half of a vassal's are whoever's they serve. */
export const landCounted = (
  player: Player,
  game: Pick<Game, 'cities' | 'extension'>
): number => sharedWithMaster(player, (each) => landOf(each, game), game);

export const peopleCounted = (
  player: Player,
  game: Pick<Game, 'cities' | 'cityGrowth' | 'extension'>
): number => sharedWithMaster(player, (each) => peopleOf(each, game), game);

/** What `player` has of each. */
const amountsOf = (player: Player, game: ScoreGame): Amounts => ({
  citizens: peopleCounted(player, game),
  land: landCounted(player, game),
  advances: sum(
    game.playerResearch
      .getByPlayer(player)
      .complete()
      .map((advance) => (knownAdvance(advance.sourceClass())?.era ?? 0) + 1)
  ),
  wonders:
    game.cities
      .getByPlayer(player)
      .flatMap((city) => buildingsIn(city, game))
      .filter(({ kind }) => isWonder(kind)).length * WONDER,
});

/**
 * Each part of `player`'s score, by the share they have of all there is. Once the game's over it's worth more the harder
 *  it was, and whoever won has their share counted of what there'd usually be by then, so the sooner the better. With
 *  `result` `null` it's as it stands, as if the game were still on. Nobody who's out has any.
 */
export const scoreOf = (
  player: Player,
  game: ScoreGame,
  result: GameResult | null = game.gameResult.get()
): Amounts => {
  const world = currentWorld(game.landMasses);

  if (
    world === null ||
    isDefeated(player, game.cities, game.units, null, () => true)
  ) {
    return { citizens: 0, land: 0, advances: 0, wonders: 0 };
  }

  const most = mostIn(world, game),
    amounts = amountsOf(player, game),
    handicap =
      result === null
        ? 100
        : 100 +
          defines.SCORE_HANDICAP_PERCENT_OFFSET +
          difficulties.indexOf(levelNumbers(game.difficulty)) *
            defines.SCORE_HANDICAP_PERCENT_PER,
    isWinner = result !== null && result.winner() === player;

  return TERMS.reduce(
    (score, term) => {
      const begun = first[term],
        // By somebody who's won, how far along the game was.
        along = isWinner ? result!.turn() / gameTurns : 1,
        all = !isWinner
          ? most[term]
          : begun === 0
          ? most[term] * along
          : begun * Math.pow(Math.floor(most[term] / begun), along);

      score[term] = Math.floor(
        (Math.floor((all === 0 ? 1 : amounts[term] / all) * FACTORS[term]) *
          handicap) /
          100
      );

      return score;
    },
    { citizens: 0, land: 0, advances: 0, wonders: 0 }
  );
};

/** All of it together. */
export const totalScore = (player: Player, game: ScoreGame): number =>
  sum(Object.values(scoreOf(player, game)));

/** And as it stands, which is what players are ranked by, whether or not the game's been won. */
export const runningScore = (player: Player, game: ScoreGame): number =>
  sum(Object.values(scoreOf(player, game, null)));

export default scoreOf;
