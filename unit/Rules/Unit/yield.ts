import { isHill, isPeak } from '../../../world/lib/onTile';
import {
  BaseYield,
  Yield as UnitYield,
  unitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import { KnownUnit, unitTable } from '../../unitTable';
import { Movement, Visibility } from '@civ-clone/core-unit/Yields';
import { Capacity, CargoWeight } from '@civ-clone/core-unit-transport/Yields';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { promoted } from '../../lib/modifiers';

/** How far every unit sees, in tiles, before its promotions. */
const SIGHT = 1;

/** How much further one on a hill does, over what's lower. */
const FROM_A_HILL = 1;

/**
 * A unit has one strength, which it attacks and defends at: nothing for one that only defends, or the other way about
 *  for what never fights.
 */
export const baseStats = ({
  entry: { airCombat, combat = airCombat ?? 0, moves, onlyDefensive },
}: KnownUnit): [
  attack: number,
  defence: number,
  movement: number,
  visibility: number
] => [onlyDefensive ? 0 : combat, combat, moves, SIGHT];

export const getRules = (
  game: Pick<Game, 'terrainFeatures' | 'transports' | 'unitImprovements'>
): (UnitYield | BaseYield)[] => [
  ...unitTable.flatMap((known): (UnitYield | BaseYield)[] =>
    unitYield(known.unit, ...baseStats(known))
  ),

  ...unitTable
    .filter(({ entry }) => entry.cargo !== undefined)
    .map(
      ({ unit: UnitType, entry }) =>
        new UnitYield(
          `civ4-unit:unit/yield/capacity/${entry.key}`,
          new Criterion(
            (unit: Unit, unitYield: Yield): boolean =>
              unitYield instanceof Capacity && unit instanceof UnitType
          ),
          new Effect((unit: Unit, unitYield: Yield): void =>
            unitYield.set(entry.cargo!)
          )
        )
    ),

  // Everybody takes up as much room.
  new UnitYield(
    'civ4-unit:unit/yield/cargo-weight',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean =>
        unitYield instanceof CargoWeight
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.set(
        game.transports.getByTransport(unit as unknown as ITransport).length
      )
    )
  ),

  new UnitYield(
    'civ4-unit:unit/yield/movement/promotions',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof Movement
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.add(promoted(unit, 'movesChange', game), 'promotions')
    )
  ),
  new UnitYield(
    'civ4-unit:unit/yield/visibility/promotions',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof Visibility
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.add(promoted(unit, 'visibilityChange', game), 'promotions')
    )
  ),
  new UnitYield(
    'civ4-unit:unit/yield/visibility/hill',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof Visibility
    ),
    new Criterion(
      (unit: Unit): boolean =>
        isHill(unit.tile(), game.terrainFeatures) || isPeak(unit.tile())
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.add(FROM_A_HILL, 'hill')
    )
  ),
];

export default getRules;
