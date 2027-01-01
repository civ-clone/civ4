import { civicOptions, civicsOf } from './civics';
import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { computersPay } from '../../difficulty/computersPay';
import { defines } from '../../tables/defines';
import { levelOf } from '../../difficulty/level';
import { traitTotal } from '../../civilizations/lib/traits';
import { upkeeps } from '../../tables/upkeeps';

/** What `civic` costs `player` a turn: by how many people they have, and how many cities. */
export const upkeepOf = (
  player: Player,
  civic: CivicEntry,
  game: Game
): number => {
  const upkeep = upkeeps.find(({ key }) => key === civic.upkeep);

  if (upkeep === undefined) {
    return 0;
  }

  const cities = game.cities.getByPlayer(player),
    people = cities.reduce(
      (total, city) => total + game.cityGrowth.getByCity(city).size(),
      0
    ),
    option = civicOptions.indexOf(civic.civicOptionType),
    part = (count: number, percent: number): number =>
      Math.floor((Math.max(0, count) * percent) / 100),
    percents = [
      Math.max(
        0,
        100 + traitTotal(player, ({ upkeepModifier }) => upkeepModifier)
      ),
      levelOf(player, game.difficulty, game.clients).civicUpkeepPercent,
    ];

  return computersPay(
    player,
    percents.reduce(
      (total, percent) => Math.floor((total * percent) / 100),
      part(
        people + defines.UPKEEP_POPULATION_OFFSET - option,
        upkeep.populationPercent
      ) +
        part(
          cities.length +
            defines.UPKEEP_CITY_OFFSET +
            option -
            Math.floor(civicOptions.length / 2),
          upkeep.cityPercent
        )
    ),
    ({ aiCivicUpkeepPercent }) => aiCivicUpkeepPercent,
    game,
    0
  );
};

/** What all of `player`'s civics do. */
export const civicUpkeep = (player: Player, game: Game): number =>
  civicsOf(player, game).reduce(
    (total, civic) => total + upkeepOf(player, civic, game),
    0
  );
