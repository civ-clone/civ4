import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { defines } from '../../../tables/defines';
import healingRules from '@civ-clone/base-unit-healing/lib/healingRules';
import { isCityTo } from '../../../improvements/lib/fort';
import { isExertion } from '../../lib/moves';
import { isPromoted, promoted } from '../../lib/modifiers';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

type HealingGame = Pick<
  Game,
  | 'cities'
  | 'interactions'
  | 'landMasses'
  | 'rules'
  | 'tileImprovements'
  | 'unitImprovements'
  | 'units'
>;

/** How much `unit` heals in a turn it rests where it is: by whose land it is, its promotions, and the best medic by. */
export const healRate = (unit: Unit, game: HealingGame): number => {
  const tile = unit.tile(),
    holder = holderOf(tile),
    own = holder === unit.player(),
    city = game.cities.getByTile(tile),
    // A Fort is as good as a city. In an enemy's there's no rest.
    inCity =
      isCityTo(tile, unit.player(), game) &&
      (city === null || !areEnemies(unit.player(), city.player(), game)),
    hostile = holder !== null && areEnemies(unit.player(), holder, game),
    friends = (at: typeof tile): Unit[] =>
      game.units
        .getByTile(at)
        .filter((friend) => friend.player() === unit.player()),
    care = [
      ...friends(tile).map((medic) =>
        promoted(medic, 'sameTileHealChange', game)
      ),
      ...tile
        .getNeighbours()
        .filter((neighbour) => neighbour.isLand() === tile.isLand())
        .flatMap(friends)
        .map((medic) => promoted(medic, 'adjacentTileHealChange', game)),
    ];

  return (
    (inCity
      ? defines.CITY_HEAL_RATE +
        (own ? 0 : promoted(unit, 'neutralHealChange', game))
      : own
      ? defines.FRIENDLY_HEAL_RATE
      : hostile
      ? defines.ENEMY_HEAL_RATE + promoted(unit, 'enemyHealChange', game)
      : defines.NEUTRAL_HEAL_RATE + promoted(unit, 'neutralHealChange', game)) +
    Math.max(0, ...care)
  );
};

/** A unit that did nothing last turn heals, and one that marches heals whatever it did. */
export const getRules = (game: HealingGame): (Moved | TurnStart)[] =>
  healingRules(
    {
      cityRegistry: game.cities,
      landMassRegistry: game.landMasses,
      ruleRegistry: game.rules,
      unitImprovementRegistry: game.unitImprovements,
      unitRegistry: game.units,
    },
    {
      prefix: 'civ4-unit',
      hitPointsPerStep: 1,
      restSteps: (unit: Unit): number => healRate(unit, game),
      inCityMultiplier: 1,
      countsAsMove: (unit, action): boolean =>
        isExertion(action) && !isPromoted(unit, 'alwaysHeal', game),
    }
  ) as (Moved | TurnStart)[];

export default getRules;
