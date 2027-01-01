import { KnownUnit, unitTable } from '../unitTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { advanceOf } from '../../science/advanceTable';
import { civilizationOf } from '../../civilizations/civilizationTable';
import { computersPay } from '../../difficulty/computersPay';
import { defines } from '../../tables/defines';
import { foodToGrow } from '../../city/Rules/City/growth-cost';
import { isByWater } from '../../world/lib/isByWater';
import { watersBy } from '../../world/lib/waterBody';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { levelNumbers } from '../../difficulty/level';
import { resourceOn } from '../../resources/lib/resourceOn';
import { resourcesOf } from '../../network/lib/resources';
import { unitClasses } from '../../tables/unitClasses';

const usual = new Map(
    unitClasses.map(({ key, defaultUnit }) => [key, defaultUnit])
  ),
  byKey = new Map(unitTable.map((known) => [known.entry.key, known]));

/** The version of a class of unit that `player`'s civilization has, or nothing if it has none. */
export const unitFor = (player: Player, kind: string): KnownUnit | null => {
  const civilization = civilizationOf(player);

  return civilization?.noUnits?.includes(kind)
    ? null
    : byKey.get(civilization?.units?.[kind] ?? usual.get(kind) ?? '') ?? null;
};

/** What `player` upgrades `known` to, a step at a time: their own version of each kind it leads to, in the kinds' order. */
export const nextOf = (player: Player, { entry }: KnownUnit): KnownUnit[] =>
  unitClasses
    .filter(({ key }) => entry.unitClassUpgrades?.[key])
    .map(({ key }) => key)
    .map((kind) => unitFor(player, kind))
    .filter((known): known is KnownUnit => known !== null);

/** Everything `player` could ever make of `known`, however many steps on. */
export const laterThan = (
  player: Player,
  known: KnownUnit,
  found: Set<KnownUnit> = new Set()
): Set<KnownUnit> => {
  nextOf(player, known).forEach((next) => {
    if (!found.has(next)) {
      found.add(next);
      laterThan(player, next, found);
    }
  });

  return found;
};

/**
 * Whether a city where `city` is may train `known` at all: its ships by enough water, with something in it for those that
 *  come for that, and the rest on enough land.
 */
export const isTrainingGround = (
  { entry }: KnownUnit,
  city: City,
  game: Pick<Game, 'landMasses' | 'terrainFeatures'>
): boolean => {
  const size = entry.minAreaSize;

  return entry.domain === 'Sea'
    ? isByWater(city.tile(), size ?? 1) &&
        (!entry.needsBonusNearby ||
          watersBy(city.tile()).some((water) =>
            [...water].some(
              (tile) => resourceOn(tile, game.terrainFeatures) !== null
            )
          ))
    : size === undefined ||
        (game.landMasses.getByTile(city.tile())?.tiles().length ?? 0) >= size;
};

/** What `city` has the use of, looked for only if it's asked, and once. */
const reachOf = (city: City, game: Game): (() => Set<string>) => {
  let resources: Set<string> | null = null;

  return () => (resources ??= resourcesOf(city, game));
};

const hasAll = (
  known: KnownUnit,
  city: City,
  game: Game,
  resources: () => Set<string>
): boolean => {
  const { bonusType, prereqBonuses, prereqTech, techTypes } = known.entry,
    player = city.player(),
    research = game.playerResearch.getByPlayer(player);

  return (
    unitFor(player, known.entry.class) === known &&
    [...(prereqTech === undefined ? [] : [prereqTech]), ...(techTypes ?? [])]
      .map(advanceOf)
      .every((advance) => research.completed(advance)) &&
    isTrainingGround(known, city, game) &&
    (bonusType === undefined || resources().has(bonusType)) &&
    (prereqBonuses === undefined ||
      prereqBonuses.some((key) => resources().has(key)))
  );
};

/** Whether `city` has all it takes to train `known`, even if that's outdone by what it leads to. */
export const hasWhatItTakes = (
  known: KnownUnit,
  city: City,
  game: Game
): boolean => hasAll(known, city, game, reachOf(city, game));

/**
 * What `city` trains in place of `known` once it could train all that that leads to, or something later on each way, or
 *  nothing while it can't: Warriors are still to be had by whoever has the Copper for Axemen but not for Spearmen.
 */
export const outdoneBy = (
  known: KnownUnit,
  city: City,
  game: Game
): KnownUnit | null => {
  const resources = reachOf(city, game),
    answers = new Map<KnownUnit, KnownUnit | null>(),
    latestFrom = (from: KnownUnit): KnownUnit | null => {
      const answered = answers.get(from);

      if (answered !== undefined) {
        return answered;
      }

      // Should the table ever go round in a circle.
      answers.set(from, null);

      const answer =
        latestOf(nextOf(city.player(), from).map(latestFrom)) ??
        (hasAll(from, city, game, resources) ? from : null);

      answers.set(from, answer);

      return answer;
    },
    // The last of them, as the original has it.
    latestOf = (found: (KnownUnit | null)[]): KnownUnit | null =>
      found.filter((one) => one !== null).slice(-1)[0] ?? null,
    next = nextOf(city.player(), known).map(latestFrom);

  return next.includes(null) ? null : latestOf(next);
};

export const isOutdone = (known: KnownUnit, city: City, game: Game): boolean =>
  outdoneBy(known, city, game) !== null;

/** What the first people of a city and their belongings take: for a computer player, by how fast its cities grow. */
const settlersCost = (
  player: Player | null,
  { clients, difficulty }: Pick<Game, 'clients' | 'difficulty'>
): number => {
  const food = foodToGrow(1),
    grows =
      player === null || isHuman(player, clients) || isBarbarian(player)
        ? food
        : Math.floor((food * levelNumbers(difficulty).aiGrowthPercent) / 100);

  return (
    defines.ADVANCED_START_CITY_COST +
    Math.floor((grows * defines.ADVANCED_START_POPULATION_COST) / 100)
  );
};

/** What `player` pays in production for one of `known`, or, for nobody in particular, what it usually costs. */
export const trainingCost = (
  { entry }: KnownUnit,
  player: Player | null,
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): number =>
  entry.found
    ? settlersCost(player, game)
    : player === null
    ? entry.cost ?? 0
    : computersPay(
        player,
        entry.cost ?? 0,
        ({ aiTrainPercent }) => aiTrainPercent,
        game
      );

/** Whether any city ever trains one: not beasts, nor the great, who come of themselves. */
export const isTrained = ({ entry }: KnownUnit): boolean =>
  entry.found === true || (entry.cost ?? 0) > 0;
