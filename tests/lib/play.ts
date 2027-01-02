import { Grassland, Ocean } from '../../world/Terrains';
import { Attack as AttackAction } from '@civ-clone/library-unit/Actions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import { Game } from '@civ-clone/core-game';
import City from '@civ-clone/core-city/City';
import { Food, Production } from '../../city/Yields';
import { Arabian, Roman } from '../../civilizations/Civilizations';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import { advanceOf, advanceTable } from '../../science/advanceTable';
import { buildItems as trainedUnits } from '../../unit/registerAvailableBuildItems';
import { buildItems } from '../../buildings/registerAvailableBuildItems';
import { buildItems as projects } from '../../projects/registerAvailableBuildItems';
import { createRng } from '@civ-clone/core-random/Rng';
import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { register as registerBuildings } from '../../buildings/registerRules';
import { register as registerCity } from '../../city/registerRules';
import { register as registerReligion } from '../../religion/registerRules';
import { register as registerCivics } from '../../civics/registerRules';
import { register as registerCivilizations } from '../../civilizations/registerRules';
import { register as registerCorporations } from '../../corporations/registerRules';
import { register as registerCouncils } from '../../councils/registerRules';
import { register as registerCulture } from '../../culture/registerRules';
import { register as registerCultureYield } from '@civ-clone/base-yield-culture/registerRules';
import { register as registerEspionage } from '../../espionage/registerRules';
import { register as registerEvents } from '../../events/registerRules';
import { register as registerNature } from '../../nature/registerRules';
import { register as registerNuclear } from '../../nuclear/registerRules';
import { register as registerPower } from '../../power/registerRules';
import { register as registerScore } from '../../score/registerRules';
import { register as registerVillages } from '../../villages/registerRules';
import { register as registerWarWeariness } from '../../war-weariness/registerRules';
import { register as registerYear } from '../../game-year/registerRules';
import { register as registerGreatPeople } from '../../great-people/registerRules';
import { register as registerHappiness } from '../../happiness/registerRules';
import { register as registerProcesses } from '../../processes/registerRules';
import { register as registerScience } from '../../science/registerRules';
import { register as registerTrade } from '../../trade/registerRules';
import { register as registerHealth } from '../../health/registerRules';
import { register as registerImprovements } from '../../improvements/registerRules';
import { register as registerProjects } from '../../projects/registerRules';
import { register as registerPromotions } from '../../promotions/registerRules';
import { register as registerTradeRates } from '../../trade-rate/registerRules';
import { register as registerTreasury } from '../../treasury/registerRules';
import { register as registerUnits } from '../../unit/registerRules';
import { register as registerWorld } from '../../world/registerRules';

const usual = { rows: 7, columns: 9 };

/**
 * Gives `game` the rules, and what there is to build, of everything here but diplomacy, by which everybody would be at
 *  peace as soon as they met, and what runs players' turns and says who's out of the game.
 */
export const withRules = (game: Game): Game => {
  registerBuildings(game);
  registerCity(game);
  registerCivics(game);
  registerReligion(game);
  registerCivilizations(game);
  registerCorporations(game);
  registerCouncils(game);
  registerEspionage(game);
  registerEvents(game);
  registerCultureYield(game);
  registerCulture(game);
  registerYear(game);
  registerGreatPeople(game);
  registerHappiness(game);
  registerHealth(game);
  registerImprovements(game);
  registerNature(game);
  registerNuclear(game);
  registerProcesses(game);
  registerProjects(game);
  registerPromotions(game);
  registerScience(game);
  registerTrade(game);
  registerTradeRates(game);
  registerTreasury(game);
  registerUnits(game);
  registerVillages(game);
  registerScore(game);
  registerPower(game);
  registerWarWeariness(game);
  registerWorld(game);

  game.advances.register(...advanceTable.map(({ advance }) => advance));
  game.availableCityBuildItems.register(
    ...(buildItems as any[]),
    ...(trainedUnits as any[]),
    ...(projects as any[])
  );

  return game;
};

/** A game on grassland, with the sea down its last column, or on `terrain`'s world: of 7 rows of 9, unless it's said. */
export const play = async (
  seed = 1,
  terrain: (x: number, y: number) => Terrain = (x) =>
    x === columns - 1 ? new Ocean() : new Grassland(),
  { columns, rows } = usual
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
  withRules(game);

  // Laid without the game's rules, which would grow and hide things in it, and has them from then on.
  const { rules } = new Game(),
    world = new World(new Plain(), rules, game.landMasses);

  await world.build();
  rules.register(...game.rules.entries());

  const [player, rival, barbarians] = [0, 1, 2].map((index) => {
    const player = new Player(game.rules);

    player.setCivilization(new [Roman, Arabian, Barbarian][index]());

    game.players.register(player);

    // It has all been seen.
    const known = new PlayerWorld(player, world, game.rules);

    known.register(...world.entries());
    game.playerWorlds.register(known);

    return player;
  });

  return {
    game,
    player,
    rival,
    barbarians,
    world,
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
    found: (by: Player, x: number, y: number): City =>
      new City(by, world.get(x, y), `${x}-${y}`, game.rules, game.workedTiles),
    /** What a city makes of something. */
    makes: (city: City, YieldType: typeof Yield): number =>
      Number(reduceYield(city.yields(), YieldType).toFixed(6)),
    /** A turn of each of `cities`: its food is stored and its production goes into what it's building. */
    turn: (...cities: City[]): void =>
      cities.forEach((city) => {
        const yields = city.yields();

        [Food, Production].forEach((YieldType) => {
          game.rules.process(
            ProcessYield,
            new YieldType(reduceYield(yields, YieldType)),
            city,
            yields
          );
        });
      }),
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
