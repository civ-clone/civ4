import { Food, Production, Trade } from '../../world/Yields';
import { healthLeft, roomFor } from './room';
import { BuildingEntry } from '../../tables/buildings';
import City from '@civ-clone/core-city/City';
import { Culture as CultureYield, Gold, Research } from '../../city/Yields';
import { Game } from '@civ-clone/core-game';
import { KnownBuilding } from '../../buildings/buildingTable';
import Player from '@civ-clone/core-player/Player';
import Yield from '@civ-clone/core-yield/Yield';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { stateReligionOf } from '../../religion/lib/religions';
import { levelOf } from '../../culture/lib/cityCulture';
import { maintenanceOf } from '../../treasury/lib/maintenance';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { resourcesOf } from '../../network/lib/resources';

/** What a citizen more that a city may have is worth, for one the city has people for already, and for one it may yet. */
const WANTED = 3,
  MAY_WANT = 0.6;

/** What all else there is to a wonder is worth, for each 100 it costs. */
const A_WONDER = 1;

/** What it's worth to have a council's seat. */
const A_COUNCIL = 10;

/** What a building is scored for by what it costs: as it is for one that costs this, and less for a dearer. */
const USUAL_COST = 100;

const sum = (amounts: { [name: string]: number } | undefined): number =>
  Object.values(amounts ?? {}).reduce((total, amount) => total + amount, 0);

/** What of `changes` `has` says there is. */
const sumOf = (
  changes: { [name: string]: number } | undefined,
  has: (name: string) => boolean
): number =>
  sum(
    Object.fromEntries(
      Object.entries(changes ?? {}).filter(([name]) => has(name))
    )
  );

/** What making room for `more` is worth to a city with room for `left`. */
const roomWorth = (more: number, left: number): number =>
  more <= 0
    ? more * WANTED
    : Math.min(more, Math.max(0, 1 - left)) * WANTED +
      Math.max(0, more - Math.max(0, 1 - left)) * MAY_WANT;

/** What it's worth to `player` to have a council meet with them: one of a religion more, the more there are who share it. */
const councilWorth = (
  player: Player,
  { diploVoteType, stateReligion }: BuildingEntry,
  game: Game
): number => {
  if (diploVoteType === undefined) {
    return 0;
  }

  if (!stateReligion) {
    return A_COUNCIL;
  }

  const everybody = civilizations(game.players.entries(), game.rules),
    own = stateReligionOf(player, game);

  return (
    (2 *
      A_COUNCIL *
      everybody.filter((each) => stateReligionOf(each, game) === own).length) /
    everybody.length
  );
};

/**
 * How much good `building` would do `city`, which makes `yields`: by what the table says it gives, each thing in
 *  proportion to what the city has for it to work on. Ours, as rough as the other games'.
 */
export const buildingWorth = (
  city: City,
  { entry, limit }: KnownBuilding,
  yields: Yield[],
  game: Game
): number => {
  const amount = (Type: typeof Yield): number =>
      reduceYield(yields, Type as any),
    resources = resourcesOf(city, game),
    hasResource = (key: string): boolean => resources.has(key),
    size = game.cityGrowth.getByCity(city).size(),
    research = amount(Research),
    gold = Math.max(0, amount(Gold)),
    culture = amount(CultureYield),
    waters = city
      .tilesWorked()
      .entries()
      .filter((tile) => tile.isWater()).length,
    {
      research: moreResearch = 0,
      gold: moreGold = 0,
      culture: moreCulture = 0,
    } = entry.commerceModifiers ?? {},
    ownCulture =
      entry.obsoleteSafeCommerceChanges?.culture ??
      (entry as BuildingEntry & { commerceChanges?: { culture?: number } })
        .commerceChanges?.culture ??
      0,
    happiness =
      (entry.happiness ?? 0) + sumOf(entry.bonusHappinessChanges, hasResource),
    health = (entry.health ?? 0) + sumOf(entry.bonusHealthChanges, hasResource),
    {
      food = 0,
      production = 0,
      commerce = 0,
    } = entry.seaPlotYieldChanges ?? {};

  return (
    (moreResearch * research + moreGold * gold + (moreCulture * culture) / 3) /
      100 +
    ((entry.yieldModifiers?.production ?? 0) * amount(Production)) / 100 +
    // A city with no culture of its own works only what's beside it.
    (ownCulture > 0 ? (levelOf(city, game) < 2 && culture < 2 ? 4 : 0.4) : 0) +
    ((entry.foodKept ?? 0) / 100) *
      (amount(Food) >= 2 && roomFor(yields) > 0 ? 5 : 1) +
    roomWorth(happiness, roomFor(yields)) +
    roomWorth(health, healthLeft(yields)) * 0.7 +
    ((-(entry.maintenanceModifier ?? 0) / 100) * maintenanceOf(city, game)) /
      100 +
    waters * (food * 1.5 + production * 1.5 + commerce) +
    (entry.tradeRoutes ?? 0) * 1.5 +
    sum(entry.specialistCounts) * (size > 6 ? 0.5 : 0.1) +
    sum(entry.freeSpecialistCounts) * 2 +
    (sum(entry.unitCombatFreeExperiences) +
      sum(entry.domainFreeExperiences) +
      (entry.experience ?? 0)) *
      (amount(Production) >= 8 ? 0.12 : 0.02) +
    (entry.defense ?? 0) * 0.005 +
    sum(entry.yieldChanges as { [name: string]: number } | undefined) +
    (limit === null ? 0 : (A_WONDER * entry.cost) / 100) +
    councilWorth(city.player(), entry, game)
  );
};

/** The same, less where it costs the city more to build. */
export const buildingScore = (
  city: City,
  known: KnownBuilding,
  yields: Yield[],
  game: Game
): number => {
  const worth = buildingWorth(city, known, yields, game);

  return worth <= 0
    ? 0
    : worth * Math.sqrt(USUAL_COST / Math.max(20, known.entry.cost));
};
