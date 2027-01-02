import {
  FREE_UNITS,
  INFLATION as INFLATION_FORTUNE,
  fortuneOf,
} from '../../events/Fortune';
import { anarchyFor, civicTotal } from '../../civics/lib/civics';
import { civicUpkeep } from '../../civics/lib/upkeep';
import { unitEntry } from '../../unit/unitTable';
import { Game } from '@civ-clone/core-game';
import { IncomePart } from '@civ-clone/core-treasury/Rules/Income';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { computersPay } from '../../difficulty/computersPay';
import { defines } from '../../tables/defines';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelOf } from '../../difficulty/level';
import { maintenanceOf } from './maintenance';
import { speeds } from '../../tables/speeds';

/** What each thing a player pays for is called among what their treasury gains. */
export const CIVICS = 'civics',
  CITY_UPKEEP = 'upkeep',
  INFLATION = 'inflation',
  SUPPLY = 'supply',
  UNIT_UPKEEP = 'unit-upkeep';

const speed = speeds.find(({ key }) => key === 'Normal')!;

/** What `units`, all that a player has, cost beyond those a player has for nothing. Some civics have those that fight cost more. */
const unitCost = (player: Player, units: Unit[], game: Game): number => {
  const cities = game.cities.getByPlayer(player),
    people = cities.reduce(
      (total, city) => total + game.cityGrowth.getByCity(city).size(),
      0
    ),
    level = levelOf(player, game.difficulty, game.clients),
    // A computer player has more for nothing once it has met a person.
    given =
      !isHuman(player, game.clients) &&
      game.players.some(
        (other) =>
          other !== player &&
          isHuman(other, game.clients) &&
          hasMet(player, other, game)
      )
        ? cities.length
        : 0,
    free =
      level.freeUnits +
      defines.INITIAL_BASE_FREE_UNITS +
      civicTotal(player, ({ baseFreeUnits }) => baseFreeUnits, game) +
      Math.floor(
        (people *
          (defines.INITIAL_FREE_UNITS_POPULATION_PERCENT +
            civicTotal(
              player,
              ({ freeUnitsPopulationPercent }) => freeUnitsPopulationPercent,
              game
            ))) /
          100
      ) +
      fortuneOf(player, FREE_UNITS, game) +
      given;

  const soldiers = units.filter((unit) => unitEntry(unit)?.militarySupport);

  return Math.floor(
    ((Math.max(0, units.length - free) * defines.INITIAL_GOLD_PER_UNIT +
      Math.max(0, soldiers.length - given) *
        civicTotal(
          player,
          ({ goldPerMilitaryUnit }) => goldPerMilitaryUnit,
          game
        )) *
      level.unitCostPercent) /
      100
  );
};

/** What it costs to keep those of `units` who are beyond their own borders. */
const supplyCost = (player: Player, units: Unit[]): number =>
  Math.floor(
    (Math.max(
      0,
      units.filter((unit) => holderOf(unit.tile()) !== player).length -
        defines.INITIAL_FREE_OUTSIDE_UNITS
    ) *
      defines.INITIAL_OUTSIDE_UNIT_GOLD_PERCENT) /
      100
  );

/** By how many percent everything costs `player` more than it did, which goes up as the game goes on. */
export const inflationFor = (player: Player, game: Game): number => {
  const turns = game.turn.value() + speed.inflationOffset;

  if (turns <= 0) {
    return 0;
  }

  const level = levelOf(player, game.difficulty, game.clients),
    each = [
      level.inflationPercent,
      computersPay(
        player,
        100,
        ({ aiInflationPercent }) => aiInflationPercent,
        game,
        0
      ),
      // And what has befallen them.
      Math.max(0, 100 + fortuneOf(player, INFLATION_FORTUNE, game)),
    ].reduce(
      (rate, percent) => Math.floor((rate * percent) / 100),
      speed.inflationPercent
    );

  return (
    Math.floor((turns * each) / 100) +
    Math.floor((turns * (turns - 1) * each * each) / 2000000)
  );
};

/** All that `player` pays a turn, each thing less than nothing. The barbarians pay for nothing, nor does anybody during Anarchy. */
export const costsOf = (player: Player, game: Game): IncomePart[] => {
  if (isBarbarian(player) || anarchyFor(player, game) > 0) {
    return [];
  }

  const units = game.units.getByPlayer(player),
    civics = civicUpkeep(player, game),
    upkeep = Math.floor(
      game.cities
        .getByPlayer(player)
        .reduce((total, city) => total + maintenanceOf(city, game), 0) / 100
    ),
    unitUpkeep = computersPay(
      player,
      unitCost(player, units, game),
      ({ aiUnitCostPercent }) => aiUnitCostPercent,
      game,
      0
    ),
    supply = computersPay(
      player,
      supplyCost(player, units),
      ({ aiUnitSupplyPercent }) => aiUnitSupplyPercent,
      game,
      0
    );

  return [
    { source: CITY_UPKEEP, value: -upkeep },
    { source: UNIT_UPKEEP, value: -unitUpkeep },
    { source: SUPPLY, value: -supply },
    { source: CIVICS, value: -civics },
    {
      source: INFLATION,
      value: -Math.floor(
        ((upkeep + unitUpkeep + supply + civics) * inflationFor(player, game)) /
          100
      ),
    },
  ].filter(({ value }) => value < 0);
};

export default costsOf;
