import { Grassland, Ocean } from '../../world/Terrains';
import { Attack as AttackAction } from '@civ-clone/library-unit/Actions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import { Game } from '@civ-clone/core-game';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { advanceOf } from '../../science/advanceTable';
import { buildItems } from '../../buildings/registerAvailableBuildItems';
import { createRng } from '@civ-clone/core-random/Rng';
import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { register as registerBuildings } from '../../buildings/registerRules';
import { register as registerImprovements } from '../../improvements/registerRules';
import { register as registerPromotions } from '../../promotions/registerRules';
import { register as registerUnits } from '../../unit/registerRules';
import { register as registerWorld } from '../../world/registerRules';

class Roman extends Civilization {}
class Arabian extends Civilization {}

const rows = 7,
  columns = 9;

/** A game on grassland, with the sea down its last column, or on `terrain`'s world of 7 rows of 9. */
export const play = async (
  seed = 1,
  terrain: (x: number, y: number) => Terrain = (x) =>
    x === columns - 1 ? new Ocean() : new Grassland()
) => {
  class Plain extends Generator {
    constructor() {
      super(rows, columns);
    }

    generate(): Promise<Terrain[]> {
      return Promise.resolve(
        Array.from({ length: rows * columns }, (_, index) =>
          terrain(index % columns, Math.floor(index / columns))
        )
      );
    }
  }

  const game = new Game({ rng: createRng(seed) });

  game.pathFinders.register(BasePathFinder);
  registerBuildings(game);
  registerImprovements(game);
  registerPromotions(game);
  registerUnits(game);
  registerWorld(game);

  game.availableCityBuildItems.register(...(buildItems as any[]));

  const world = new World(new Plain(), new Game().rules, game.landMasses);

  await world.build();

  const [player, rival, barbarians] = [0, 1, 2].map((index) => {
    const player = new Player(game.rules);

    player.setCivilization(new [Roman, Arabian, Barbarian][index]());

    game.players.register(player);
    game.playerResearch.register(
      new PlayerResearch(player, game.advances, game.rules)
    );

    return player;
  });

  return {
    game,
    player,
    rival,
    barbarians,
    at: (x: number, y: number): Tile => world.get(x, y),
    place: (UnitType: typeof Unit, by: Player, x: number, y: number): Unit =>
      new (UnitType as unknown as new (...args: unknown[]) => Unit)(
        null,
        by,
        world.get(x, y),
        game.rules,
        game.transports
      ),
    /** A city of `by`'s, which can build. */
    found: (by: Player, x: number, y: number): City => {
      const city = new City(by, world.get(x, y), `${x}-${y}`, game.rules);

      if (!game.cities.entries().includes(city)) {
        game.cities.register(city);
      }

      if (!game.cityBuilds.some((build) => build.city() === city)) {
        game.cityBuilds.register(
          new CityBuild(city, game.availableCityBuildItems, game.rules)
        );
      }

      if (!game.cityGrowth.some((growth) => growth.city() === city)) {
        game.cityGrowth.register(new CityGrowth(city, game.rules));
      }

      return city;
    },
    learn: (by: Player, ...advances: string[]): void =>
      advances.forEach((advance) =>
        game.playerResearch.getByPlayer(by).addAdvance(advanceOf(advance))
      ),
    /** What `city` can build, by name. */
    builds: (city: City): string[] =>
      game.cityBuilds
        .getByCity(city)
        .available()
        .map((item) => (item.item() as unknown as { name: string }).name),
    promote: (unit: Unit, ...types: (typeof Promotion)[]): void =>
      types.forEach((type) =>
        grantPromotion(unit, type, 'choice', {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        })
      ),
    attack: (unit: Unit, to: Tile): void =>
      new AttackAction(
        unit.tile(),
        to,
        unit,
        game.rules,
        game.units,
        game.rng
      ).perform(),
    xp: (unit: Unit): number =>
      experienceOf(unit, experienceDependencies(game)),
  };
};
