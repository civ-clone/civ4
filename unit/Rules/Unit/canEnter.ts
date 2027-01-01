import { featureEntry, terrainEntry } from '../../../world/terrainTable';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Naval } from '../../Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../../../science/advanceTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isAnimal } from '../../lib/barbarians';
import { isForAnimals } from '../../lib/animals';
import { isPeak } from '../../../world/lib/onTile';
import { unitEntry } from '../../unitTable';

/** Where nobody can go, and where some can't until their player knows how. */
export const getRules = (
  game: Pick<
    Game,
    | 'cities'
    | 'playerResearch'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'units'
  >
): CanEnter[] => [
  new CanEnter(
    'civ4-unit:unit/can-enter/animal',
    new Criterion(isAnimal),
    new Effect((unit: Unit, to: Tile): boolean => isForAnimals(to, game))
  ),
  new CanEnter(
    'civ4-unit:unit/can-enter/impassable',
    new Criterion(
      (unit: Unit, to: Tile): boolean =>
        isPeak(to) ||
        game.terrainFeatures
          .getByTerrain(to.terrain())
          .some((feature) => featureEntry(feature)?.impassable)
    ),
    new Effect(
      (unit: Unit): boolean => unitEntry(unit)?.canMoveImpassable === true
    )
  ),
  new CanEnter(
    'civ4-unit:unit/can-enter/terrain',
    new Criterion(
      (unit: Unit): boolean => unitEntry(unit)?.terrainImpassables !== undefined
    ),
    new Effect((unit: Unit, to: Tile): boolean => {
      const entry = unitEntry(unit)!,
        ground = terrainEntry(to.terrain())?.key ?? '',
        advance = entry.terrainPassableTechs?.[ground];

      return (
        !entry.terrainImpassables![ground] ||
        // A ship is safe in waters that are its own player's.
        (unit instanceof Naval && holderOf(to) === unit.player()) ||
        (advance !== undefined &&
          game.playerResearch
            .getByPlayer(unit.player())
            .completed(advanceOf(advance)))
      );
    })
  ),
];

export default getRules;
