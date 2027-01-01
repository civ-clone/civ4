import { Grassland, Ocean } from '../../world/Terrains';
import { Attack as AttackAction } from '@civ-clone/library-unit/Actions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import { Game } from '@civ-clone/core-game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { createRng } from '@civ-clone/core-random/Rng';
import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { register as registerImprovements } from '../../improvements/registerRules';
import { register as registerPromotions } from '../../promotions/registerRules';
import { register as registerUnits } from '../../unit/registerRules';
import { register as registerWorld } from '../../world/registerRules';

// Grassland, with the sea down its last column.
export const play = async (seed = 1) => {
  class Plain extends Generator {
    constructor() {
      super(7, 9);
    }

    generate(): Promise<Terrain[]> {
      return Promise.resolve(
        Array(63)
          .fill(0)
          .map((_, index) => (index % 9 === 8 ? new Ocean() : new Grassland()))
      );
    }
  }

  const game = new Game({ rng: createRng(seed) });

  game.pathFinders.register(BasePathFinder);
  registerImprovements(game);
  registerPromotions(game);
  registerUnits(game);
  registerWorld(game);

  const world = new World(new Plain(), new Game().rules, game.landMasses);

  await world.build();

  const [player, rival, barbarians] = [0, 1, 2].map((index) => {
    const player = new Player(game.rules);

    if (index === 2) {
      player.setCivilization(new Barbarian());
    }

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
