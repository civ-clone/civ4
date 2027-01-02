import { buildingsIn } from '../../buildings/lib/buildings';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Fallout } from '../../world/TerrainFeatures';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { blastTiles } from './weapons';
import { defines } from '../../tables/defines';
import { featureEntry } from '../../world/terrainTable';
import { forgetYields } from '../../world/lib/forgetYields';
import { isPeak } from '../../world/lib/onTile';
import { knownBuilding } from '../../buildings/buildingTable';
import { knownImprovement } from '../../improvements/improvementTable';
import { putToWork } from '../../culture/lib/putToWork';
import { settle } from '../../happiness/lib/settle';
import { unitEntry } from '../../unit/unitTable';

const {
  MAX_HIT_POINTS,
  NUKE_BUILDING_DESTRUCTION_PROB,
  NUKE_FALLOUT_PROB,
  NUKE_NON_COMBAT_DEATH_THRESHOLD,
  NUKE_POPULATION_DEATH_BASE,
  NUKE_POPULATION_DEATH_RAND_1,
  NUKE_POPULATION_DEATH_RAND_2,
  NUKE_UNIT_DAMAGE_BASE,
  NUKE_UNIT_DAMAGE_RAND_1,
  NUKE_UNIT_DAMAGE_RAND_2,
} = defines;

/** Takes what was made of `tile`, but for its roads, and whatever grew there, and leaves it poisoned. */
const poison = (tile: Tile, game: Game): void => {
  game.tileImprovements
    .getByTile(tile)
    .filter((improvement) => knownImprovement(improvement) !== null)
    .forEach((improvement) => game.rules.process(Removed, tile, improvement));
  game.terrainFeatures.unregister(
    ...game.terrainFeatures
      .getByTerrain(tile.terrain())
      .filter((feature) => featureEntry(feature) !== null)
  );
  game.terrainFeatures.register(new Fallout(tile.terrain()));
  forgetYields(game, tile);
};

/** What part of the harm done in `city` is done all the same, whatever shelter it has. */
const exposure = (city: City | null, game: Game): number =>
  city === null
    ? 1
    : Math.max(
        0,
        buildingsIn(city, game).reduce(
          (percent, { entry }) => percent + (entry.nukeModifier ?? 0),
          100
        )
      ) / 100;

/**
 * A nuclear explosion over `tile`, which `by` answers for, or nobody, reaching `range` about it. Land is poisoned by halves,
 *  soldiers are hurt or lost, and anybody else is lost or comes through it. Cities lose people and buildings, though never
 *  the last of their people.
 */
export const explode = (
  tile: Tile,
  range: number,
  by: Player | null,
  game: Game
): void => {
  const upTo = (most: number): number => Math.floor(game.rng() * most),
    hurt = (unit: Unit, exposed: number): void => {
      const entry = unitEntry(unit),
        damage = Math.floor(
          (NUKE_UNIT_DAMAGE_BASE +
            upTo(NUKE_UNIT_DAMAGE_RAND_1) +
            upTo(NUKE_UNIT_DAMAGE_RAND_2)) *
            exposed
        ),
        fights = (entry?.combat ?? entry?.airCombat ?? 0) > 0;

      if (
        fights
          ? unit.damage() + damage >= MAX_HIT_POINTS
          : damage >= NUKE_NON_COMBAT_DEATH_THRESHOLD
      ) {
        unit.destroy(by);
      } else if (fights) {
        unit.setDamage(unit.damage() + damage);
      }
    };

  // Whoever works land that's spoilt does better elsewhere.
  const upset = new Set<City>();

  blastTiles(tile, range).forEach((each) => {
    const city = game.cities.getByTile(each),
      exposed = exposure(city, game);

    if (
      city === null &&
      each.isLand() &&
      !isPeak(each) &&
      upTo(100) < NUKE_FALLOUT_PROB
    ) {
      const farmers = game.workedTiles.getByTile(each)?.city();

      if (farmers !== undefined) {
        upset.add(farmers);
      }

      poison(each, game);
    }

    [...game.units.getByTile(each)]
      .filter((unit) => unitEntry(unit)?.nukeImmune !== true)
      .forEach((unit) => {
        // Lost already with the ship it was aboard.
        if (!unit.destroyed()) {
          hurt(unit, exposed);
        }
      });

    if (city === null || city.destroyed()) {
      return;
    }

    game.cityImprovements
      .getByCity(city)
      .filter(
        (building: CityImprovement) =>
          knownBuilding(building)?.entry.nukeImmune !== true &&
          upTo(100) < NUKE_BUILDING_DESTRUCTION_PROB
      )
      .forEach((building: CityImprovement) => building.destroy());

    const growth = game.cityGrowth.getByCity(city),
      size = growth.size(),
      // Never more than two in three, so there's always somebody left.
      lost = Math.floor(
        Math.floor(
          (size *
            (NUKE_POPULATION_DEATH_BASE +
              upTo(NUKE_POPULATION_DEATH_RAND_1) +
              upTo(NUKE_POPULATION_DEATH_RAND_2))) /
            100
        ) * exposed
      );

    for (let person = 0; person < lost; person++) {
      growth.shrink();
    }

    settle(city, game);
  });

  upset.forEach((city) => putToWork(city, game));
};

export default explode;
