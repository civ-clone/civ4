import {
  branchesToCome,
  branchesWorth,
  paidForBranches,
  paidFromAbroad,
} from './branches';
import { Production, Trade } from '../../world/Yields';
import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Research } from '../../city/Yields';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { knownImprovement } from '../../improvements/improvementTable';
import { knownLeader } from '../../civilizations/leaderTable';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { roomFor } from './room';
import { stateReligionOf } from '../../religion/lib/religions';
import { unitEntry } from '../../unit/unitTable';
import { upkeepOf } from '../../civics/lib/upkeep';

/** What a leader's favourite is worth over what it does for them. */
const FAVOURITE = 4;

/** What a player has for a civic to work on. */
export type Standing = ReturnType<typeof standingOf>;

/** How `player` stands, which takes asking every city what it makes: once, to weigh any number of civics by. */
export const standingOf = (player: Player, game: Game) => {
  const cities = game.cities.getByPlayer(player),
    made = cities.map((city) => city.yields()),
    amounts = (Type: typeof Research | typeof Production | typeof Trade) =>
      made.map((yields) => reduceYield(yields, Type as any));

  return {
    cities,
    production: amounts(Production),
    commerce: amounts(Trade),
    research: amounts(Research),
    full: made.filter((yields) => roomFor(yields) <= 1).length,
    warring: civilizations(game.players.entries(), game.rules).some(
      (other) => other !== player && areEnemies(player, other, game)
    ),
    soldiers: game.units
      .getByPlayer(player)
      .filter((unit) => unitEntry(unit)?.militarySupport).length,
    worked: cities
      .flatMap((city) => city.tilesWorked().entries())
      .flatMap((tile) => game.tileImprovements.getByTile(tile))
      .map((improvement) => knownImprovement(improvement)?.entry.key),
    state: stateReligionOf(player, game) !== null,
  };
};

/**
 * What `civic` would do for `player` a turn, in about as much as a point of commerce is worth: what the table says it
 *  gives, by what they have for it to work on, less what it costs. Hurrying is worth nothing, as they don't. Ours, not how the original's decide.
 */
export const civicWorth = (
  player: Player,
  civic: CivicEntry,
  game: Game,
  {
    cities,
    commerce,
    full,
    production,
    research,
    soldiers,
    state,
    warring,
    worked,
  }: Standing = standingOf(player, game)
): number => {
  const total = (values: number[]): number =>
      values.reduce((sum, value) => sum + value, 0),
    onState = (amount: number | undefined): number => (state ? amount ?? 0 : 0);

  return (
    (knownLeader(player.civilization()?.leader() ?? null)?.entry
      ?.favoriteCivic === civic.key
      ? FAVOURITE
      : 0) +
    (civic.happyPerMilitaryUnit ?? 0) * full * 2.5 +
    (civic.largestCityHappiness ?? 0) * Math.min(full, 5) +
    (civic.extraHealth ?? 0) * cities.length * 0.3 +
    (civic.specialistExtraCommerces?.research ?? 0) *
      game.specialists
        .entries()
        .filter((specialist) => cities.includes(specialist.city())).length +
    (((civic.militaryProductionModifier ?? 0) +
      (civic.stateReligionBuildingProductionModifier !== undefined && state
        ? civic.stateReligionBuildingProductionModifier
        : 0) *
        2) *
      total(production) *
      (warring ? 0.5 : 0.25)) /
      100 +
    ((civic.warWearinessModifier ?? 0) * (warring ? -cities.length : 0)) / 50 +
    ((civic.yieldModifiers?.production ?? 0) * total(production)) / 100 +
    ((civic.capitalYieldModifiers?.production ?? 0) *
      (Math.max(0, ...production) + Math.max(0, ...commerce))) /
      100 +
    ((civic.commerceModifiers?.research ?? 0) * total(research)) / 100 +
    (civic.improvementYieldChanges ?? []).reduce(
      (sum, { improvementType, improvementYields }) =>
        sum +
        worked.filter((key) => key === improvementType).length *
          total(Object.values(improvementYields)),
      0
    ) +
    ((civic.freeExperience ?? 0) + onState(civic.stateReligionFreeExperience)) *
      (warring ? 2 : 1) +
    ((civic.baseFreeUnits ?? 0) > 0 ? Math.min(soldiers, 5) * 0.5 : 0) +
    ((civic.workerSpeedModifier ?? 0) * cities.length) / 100 +
    ((civic.improvementUpgradeRateModifier ?? 0) *
      worked.filter((key) => key === 'Cottage' || key === 'Hamlet').length) /
      200 +
    (civic.freeSpecialist ?? 0) * cities.length * 3 +
    (civic.tradeRoutes ?? 0) * cities.length * 2 +
    (civic.noForeignTrade ? -cities.length : 0) +
    ((civic.distanceMaintenanceModifier ?? 0) * -cities.length) / 100 +
    (onState(civic.stateReligionGreatPeopleRateModifier) * cities.length) /
      100 +
    (civic.nonStateReligionHappiness ?? 0) * full -
    (civic.goldPerMilitaryUnit ?? 0) * soldiers -
    (civic.noCorporations
      ? branchesWorth(player, game) +
        paidFromAbroad(player, game) +
        // Those take a while, and a good many Executives.
        branchesToCome(player, game) / 2
      : civic.noForeignCorporations
      ? branchesWorth(player, game, true)
      : 0) -
    ((civic.corporationMaintenanceModifier ?? 0) *
      paidForBranches(player, game)) /
      100 -
    upkeepOf(player, civic, game)
  );
};

export default civicWorth;
