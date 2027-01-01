import '../index';
import Shaped from '@civ-clone/core-world/Rules/Shaped';
import {
  Coast,
  Desert,
  Grassland,
  Mountains,
  Ocean,
  Plains,
  Tundra,
} from '../world/Terrains';
import {
  FloodPlains,
  Forest,
  Hill,
  Jungle,
  Oasis,
  River,
} from '../world/TerrainFeatures';
import { Food, Production, Trade } from '../world/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import { featureOn, isHill, isPeak, riverBetween } from '../world/lib/onTile';
import { featureTable, suits, terrainTable } from '../world/terrainTable';
import { hasFreshWater, isLake } from '../world/lib/freshWater';
import Generator from '@civ-clone/core-world-generator/Generator';
import PickGenerator from '@civ-clone/core-world-generator/Rules/PickGenerator';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import World from '@civ-clone/core-world/World';
import { createRng } from '@civ-clone/core-random/Rng';
import { defines } from '../tables/defines';
import { expect } from 'chai';
import { Hills } from '@civ-clone/base-terrain-hills/Hills';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { instance as worldSizes } from '@civ-clone/core-world-generator/WorldSizeRegistry';
import layRivers, { runAlong } from '../world/lib/layRivers';
import { register } from '../world/registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import {
  addLakes,
  shapeFeatures,
  shapeLand,
  shapeWater,
} from '../world/lib/shapeWorld';

const newGame = (seed = 1): Game => {
    const game = new Game({ rng: createRng(seed) });

    register(game);
    game.engine.registerPlugins({ '@civ-clone/civ4': '0.1.0' });

    return game;
  },
  // A world of `rows`, each letter a terrain.
  letters: { [letter: string]: typeof Terrain } = {
    g: Grassland,
    p: Plains,
    d: Desert,
    t: Tundra,
    m: Mountains,
    o: Ocean,
    c: Coast,
    h: Hills,
  },
  worldOf = async (game: Game, rows: string[]): Promise<World> => {
    class Drawn extends Generator {
      constructor() {
        super(rows.length, rows[0].length);
      }

      generate(): Promise<Terrain[]> {
        return Promise.resolve(
          rows
            .join('')
            .split('')
            .map((letter) => new letters[letter]())
        );
      }
    }

    // Built with no rules, so that it stays as it's drawn.
    const world = new World(new Drawn(), new Game().rules, game.landMasses);

    await world.build();

    return world;
  },
  // Land of a width and a height with sea all round it.
  island = (width: number, height: number): string[] => {
    const sea = 'o'.repeat(width + 12);

    return [
      ...Array(6).fill(sea),
      ...Array(height).fill('oooooo' + 'g'.repeat(width) + 'oooooo'),
      ...Array(6).fill(sea),
    ];
  },
  put = (game: Game, tile: Tile, ...types: (typeof TerrainFeature)[]): void => {
    game.terrainFeatures.register(
      ...types.map((FeatureType) => new FeatureType(tile.terrain()))
    );
  },
  // What `tile` makes: food, production and commerce.
  made = (game: Game, tile: Tile): number[] => {
    const yields = game.rules.process(TileYield, tile, null).flat();

    return [Food, Production, Trade].map((YieldType) =>
      yields
        .filter((made: unknown) => made instanceof YieldType)
        .reduce((total: number, made: any) => total + made.value(), 0)
    );
  },
  randomWorld = async (
    seed: number,
    [width, height] = [84, 52]
  ): Promise<[Game, World]> => {
    const game = newGame(seed),
      [Picked] = game.rules.process(PickGenerator) as any[],
      world = new World(
        new Picked(height, width, { topologyId: 'square' }),
        game.rules,
        game.landMasses
      );

    await world.build();

    return [game, world];
  };

describe('world', (): void => {
  it('should have a class for each terrain and feature in the tables', (): void => {
    expect(terrainTable.every(({ terrain }) => terrain !== undefined)).to.equal(
      true
    );
    expect(featureTable.every(({ feature }) => feature !== undefined)).to.equal(
      true
    );
    expect(defaultGame.terrains.length).to.equal(8);
  });

  it('should only have woods where the table lets them be', (): void => {
    expect(suits(Forest, new Tundra())).to.equal(true);
    expect(suits(Forest, new Desert())).to.equal(false);
    expect(suits(Jungle, new Grassland())).to.equal(true);
    expect(suits(Jungle, new Plains())).to.equal(false);
  });

  it('should add up what’s on a tile', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, ['gpdtmo', 'gpdtmc', 'gpdtmo', 'gpdtmo']),
      at = (x: number, y: number): Tile => world.get(x, y);

    expect([0, 1, 2, 3].map((x) => made(game, at(x, 0)))).to.eql([
      [2, 0, 0],
      [1, 1, 0],
      [0, 0, 0],
      [1, 0, 0],
    ]);

    // A hill, then the woods on it.
    put(game, at(1, 0), Hill);
    expect(made(game, at(1, 0))).to.eql([0, 2, 0]);
    put(game, at(1, 0), Forest);
    expect(made(game, at(1, 0))).to.eql([0, 3, 0]);

    put(game, at(0, 0), Hill, Jungle);
    expect(made(game, at(0, 0))).to.eql([0, 1, 0]);

    put(game, at(2, 0), Oasis);
    expect(made(game, at(2, 0))).to.eql([3, 0, 2]);

    // A river's commerce, which woods on the tile take.
    runAlong(at(0, 2), 'e', game.terrainFeatures);
    expect(made(game, at(0, 2))).to.eql([2, 0, 1]);
    expect(made(game, at(1, 2))).to.eql([1, 1, 1]);
    put(game, at(1, 2), Forest);
    expect(made(game, at(1, 2))).to.eql([1, 2, 0]);

    runAlong(at(2, 2), 'n', game.terrainFeatures);
    put(game, at(2, 2), FloodPlains);
    expect(made(game, at(2, 2))).to.eql([3, 0, 1]);

    // Nothing of a Peak, even beside a river.
    runAlong(at(4, 2), 'n', game.terrainFeatures);
    expect(made(game, at(4, 2))).to.eql([0, 0, 0]);
  });

  it('should have a river between two tiles, and each know its side of it', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, ['gggg', 'gggg', 'gggg', 'gggg']),
      [west, east, south] = [world.get(1, 1), world.get(2, 1), world.get(1, 2)];

    runAlong(west, 'e', game.terrainFeatures);
    runAlong(west, 'e', game.terrainFeatures);

    const edges = (tile: Tile): string[] | undefined =>
      featureOn(tile, River, game.terrainFeatures)?.edges();

    expect([edges(west), edges(east), edges(south)]).to.eql([
      ['e'],
      ['w'],
      undefined,
    ]);
    expect(riverBetween(west, east, game.terrainFeatures)).to.equal(true);
    expect(riverBetween(east, west, game.terrainFeatures)).to.equal(true);
    expect(riverBetween(west, south, game.terrainFeatures)).to.equal(false);

    runAlong(west, 's', game.terrainFeatures);
    expect(edges(west)).to.eql(['e', 's']);
    expect(edges(south)).to.eql(['n']);

    // Another ground beneath it has the same river.
    expect(
      featureOn(west, River, game.terrainFeatures)!.clone(new Plains()).edges()
    ).to.eql(['e', 's']);
  });

  it('should save what lies over the ground, and where the rivers run', async (): Promise<void> => {
    const [game, world] = await randomWorld(4, [40, 24]),
      classesOf = (from: Game): Game => {
        from.terrains.register(...defaultGame.terrains.entries());
        from.availableTerrainFeatures.register(
          ...defaultGame.availableTerrainFeatures.entries()
        );
        registerClasses(from);

        return from;
      },
      over = (from: Game, tile: Tile): string[] =>
        from.terrainFeatures
          .getByTerrain(tile.terrain())
          .map(
            (feature) =>
              feature.constructor.name +
              (feature instanceof River ? feature.edges().join('') : '')
          )
          .sort();

    classesOf(game);

    const saved = JSON.parse(JSON.stringify(save(game))),
      loaded = classesOf(newGame());

    hydrate(saved, loaded);

    const again = loaded.landMasses.entries()[0].tiles()[0].map() as World;

    expect(again.width()).to.equal(40);
    expect(
      (again.entries() as Tile[]).map((tile) => over(loaded, tile))
    ).to.eql((world.entries() as Tile[]).map((tile) => over(game, tile)));
  });

  it('should have fresh water by a river, a lake and an oasis, and not by the sea', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, [
        'gggggggggggg',
        'gcgggggggggg',
        'gggggggggggg',
        'gggggggggggg',
        'gggggggddggg',
        'gggggggddggg',
        'gggggggggggg',
        'gggggggggggg',
        'oooooooooooo',
        'gggggggggggg',
      ]),
      fresh = (x: number, y: number): boolean =>
        hasFreshWater(world.get(x, y), game.terrainFeatures);

    expect(isLake(world.get(1, 1))).to.equal(true);
    expect(isLake(world.get(1, 8))).to.equal(false);
    expect([fresh(2, 2), fresh(3, 3), fresh(3, 7)]).to.eql([
      true,
      false,
      false,
    ]);

    put(game, world.get(7, 4), Oasis);
    expect([fresh(7, 4), fresh(6, 3), fresh(9, 4)]).to.eql([true, true, false]);

    runAlong(world.get(4, 6), 'w', game.terrainFeatures);
    expect([fresh(4, 6), fresh(3, 6), fresh(5, 6)]).to.eql([true, true, false]);
    // A lake's own water makes more.
    expect(made(game, world.get(1, 1))).to.eql([2, 0, 2]);
  });

  it('should have a river for so much land, each from inland to the water', async (): Promise<void> => {
    const game = newGame(3),
      world = await worldOf(game, island(28, 22));

    shapeWater(world);

    const rivers = layRivers(world, game.terrainFeatures, game.rng),
      laid = rivers.reduce((total, { steps }) => total + steps.length, 0),
      wanted = Math.floor((28 * 22) / defines.PLOTS_PER_RIVER_EDGE);

    expect(rivers.length).to.be.greaterThan(1);
    // None rises once there's enough, so the last may take it past that, but no more.
    expect(laid).to.be.within(
      wanted,
      wanted + Math.max(...rivers.map(({ steps }) => steps.length))
    );

    const atWater = (corner: Tile): boolean =>
      [
        corner,
        corner.neighbour('n')!,
        corner.neighbour('w')!,
        corner.neighbour('nw')!,
      ].some((tile) => tile.isWater());

    rivers.forEach(({ source, steps }, index) => {
      const mouth = steps[steps.length - 1].to;

      // It rises inland, and only its last step comes to the water, or to a river that was there.
      expect(
        [source, ...steps.slice(0, -1).map(({ to }) => to)].some(atWater)
      ).to.equal(false);
      expect(
        atWater(mouth) ||
          rivers
            .slice(0, index)
            .some(
              (other) =>
                other.source === mouth ||
                other.steps.some(({ to }) => to === mouth)
            )
      ).to.equal(true);

      steps.forEach(({ tile, edge }) => {
        expect(tile.isLand() && tile.neighbour(edge)!.isLand()).to.equal(true);
        expect(
          riverBetween(tile, tile.neighbour(edge)!, game.terrainFeatures)
        ).to.equal(true);
      });
    });
  });

  it('should have rivers rise by high ground first, and none where the sea is too near', async (): Promise<void> => {
    for (const seed of [1, 2, 3]) {
      const game = newGame(seed),
        world = await worldOf(game, island(24, 20)),
        hill = world.get(18, 14);

      put(game, hill, Hill);

      const [{ source }] = layRivers(world, game.terrainFeatures, game.rng);

      expect([
        hill,
        hill.neighbour('e'),
        hill.neighbour('s'),
        hill.neighbour('se'),
      ]).to.include(source);

      // A hill by the shore has none of its own, and nor has a strip with the sea in reach of all of it.
      const shore = await worldOf(game, island(24, 20)),
        near = shore.get(18, 7);

      put(game, near, Hill);

      // Its other two corners are those of the land behind it too, which is far enough from the sea.
      const rises = [near, near.neighbour('e')];

      expect(rises).not.to.include(
        layRivers(shore, game.terrainFeatures, game.rng)[0].source
      );

      const narrow = await worldOf(game, island(24, 2));

      expect(layRivers(narrow, game.terrainFeatures, game.rng)).to.eql([]);
    }
  });

  it('should have a river cross the corner it turns at, and not one it only comes near', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, ['gggg', 'gggg', 'gggg', 'gggg']),
      [turn, across, north, beyond] = [
        world.get(2, 2),
        world.get(1, 1),
        world.get(2, 1),
        world.get(3, 3),
      ];

    runAlong(turn, 'w', game.terrainFeatures);
    expect(riverBetween(turn, across, game.terrainFeatures)).to.equal(false);

    runAlong(turn, 'n', game.terrainFeatures);
    expect(riverBetween(turn, across, game.terrainFeatures)).to.equal(true);
    expect(riverBetween(across, turn, game.terrainFeatures)).to.equal(true);
    expect(riverBetween(turn, beyond, game.terrainFeatures)).to.equal(false);

    // So the tile outside the bend has the river's commerce and its water too.
    expect([made(game, across), made(game, beyond)]).to.eql([
      [2, 0, 1],
      [2, 0, 0],
    ]);
    expect(hasFreshWater(across, game.terrainFeatures)).to.equal(true);
    expect(hasFreshWater(beyond, game.terrainFeatures)).to.equal(false);
    expect(hasFreshWater(north, game.terrainFeatures)).to.equal(true);
  });

  it('should have a lake of up to nine tiles, and no fresh water on a Peak', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, [
        'gggggggggggg',
        'gooogggoooog',
        'goooggmooogg',
        'gooogggooogg',
        'gggggggggggg',
      ]);

    expect(isLake(world.get(2, 2))).to.equal(true);
    expect(isLake(world.get(8, 2))).to.equal(false);

    shapeWater(world);
    // The middle of a lake is Coast too.
    expect(world.get(2, 2).terrain()).to.be.instanceOf(Coast);

    const wet = await worldOf(game, ['mg', 'og', 'gg', 'gg', 'gg', 'gg']);

    expect(
      [wet.get(0, 0), wet.get(1, 0)].map((tile) =>
        hasFreshWater(tile, game.terrainFeatures)
      )
    ).to.eql([false, true]);
  });

  it('should have a hill stand on the ground around it', async (): Promise<void> => {
    const game = newGame(),
      world = await worldOf(game, [
        'pppppppddddddd',
        'pphppppddddhdd',
        'pppppppddddddd',
        'pppppppddddddd',
        'pppppppddddddd',
      ]);

    shapeLand(world, game.terrainFeatures, game.rng);

    expect(
      [world.get(2, 1), world.get(11, 1)].map(
        (tile) => tile.terrain().constructor.name
      )
    ).to.eql(['Plains', 'Desert']);
    expect(isHill(world.get(2, 1), game.terrainFeatures)).to.equal(true);
  });

  it('should make a random world with something of everything', async (): Promise<void> => {
    const [game, world] = await randomWorld(7),
      tiles = world.entries() as Tile[],
      count = (FeatureType: new (...args: any[]) => TerrainFeature): number =>
        tiles.filter(
          (tile) => featureOn(tile, FeatureType, game.terrainFeatures) !== null
        ).length,
      land = tiles.filter((tile) => tile.isLand());

    // Only the game's own terrains are left.
    expect(
      tiles.every((tile) =>
        terrainTable.some(({ terrain }) => tile.terrain() instanceof terrain)
      )
    ).to.equal(true);
    expect(land.length / tiles.length).to.be.within(0.15, 0.45);
    [Hill, Forest, Jungle, River, FloodPlains].forEach((FeatureType) =>
      expect(count(FeatureType), FeatureType.name).to.be.greaterThan(0)
    );
    expect(tiles.some(isPeak)).to.equal(true);

    tiles.forEach((tile) => {
      const features = game.terrainFeatures.getByTerrain(tile.terrain());

      // No more than one thing growing, each where the table lets it be, and a Coast between land and Ocean.
      const growing = features.filter((feature) =>
        featureTable.some(({ feature: type }) => feature instanceof type)
      );

      expect(growing.length).to.be.lessThan(2);
      growing.forEach((feature) =>
        expect(
          suits(feature.constructor as typeof TerrainFeature, tile.terrain())
        ).to.equal(true)
      );

      if (tile.terrain() instanceof Ocean) {
        expect(tile.getNeighbours().some((beside) => beside.isLand())).to.equal(
          false
        );
      }
    });

    // Rivers about as the game has them, for the land there is, and its few lakes.
    const edges =
      tiles.reduce(
        (total, tile) =>
          total +
          (featureOn(tile, River, game.terrainFeatures)?.edges().length ?? 0),
        0
      ) / 2;

    expect(edges / (land.length / defines.PLOTS_PER_RIVER_EDGE)).to.be.within(
      0.6,
      1.4
    );
    expect(tiles.filter(isLake).length / land.length).to.be.lessThan(0.03);

    // An Oasis is only ever in dry desert.
    tiles
      .filter((tile) => featureOn(tile, Oasis, game.terrainFeatures))
      .forEach((tile) => {
        expect(tile.terrain()).to.be.instanceOf(Desert);
        expect(tile.isCoast()).to.equal(false);
        expect(featureOn(tile, River, game.terrainFeatures)).to.equal(null);
      });

    // Some hills are wooded, which no other game here has.
    expect(
      tiles.some(
        (tile) =>
          featureOn(tile, Hill, game.terrainFeatures) &&
          (featureOn(tile, Forest, game.terrainFeatures) ||
            featureOn(tile, Jungle, game.terrainFeatures))
      )
    ).to.equal(true);
  });

  it('should count its land as it is once its lakes are in', async (): Promise<void> => {
    const [game, world] = await randomWorld(7),
      tiles = world.entries() as Tile[],
      masses = game.landMasses.entries();

    expect(tiles.some(isLake)).to.equal(true);
    expect(
      masses
        .flatMap((mass) => mass.tiles())
        .map((tile) => tile.id())
        .sort()
    ).to.eql(
      tiles
        .filter((tile) => tile.isLand())
        .map((tile) => tile.id())
        .sort()
    );
    // And each is apart from the others.
    masses.forEach((mass) => {
      const within = new Set(mass.tiles());

      expect(
        mass
          .tiles()
          .flatMap((tile) => tile.getNeighbours())
          .every((beside) => beside.isWater() || within.has(beside))
      ).to.equal(true);
    });
  });

  it('should have rivers wander, some of them a long way', async (): Promise<void> => {
    const game = newGame(2),
      world = await worldOf(game, island(40, 30));

    shapeWater(world);

    const lengths = layRivers(world, game.terrainFeatures, game.rng).map(
      ({ steps }) => steps.length
    );

    expect(
      lengths.reduce((total, length) => total + length, 0) / lengths.length
    ).to.be.greaterThan(2.5);
    expect(Math.max(...lengths)).to.be.greaterThan(8);
  });

  it('should add a lake in so much land, away from other water', async (): Promise<void> => {
    const game = newGame(4),
      world = await worldOf(game, island(60, 60)),
      land = world.filter(
        (tile: Tile): boolean => tile.isLand() && !tile.isCoast()
      );

    put(game, land[0], Forest);
    addLakes(world, game.terrainFeatures, game.rng);

    const lakes = land.filter((tile) => tile.isWater());

    expect(lakes.length / land.length).to.be.within(
      0.4 / defines.LAKE_PLOT_RAND,
      1.6 / defines.LAKE_PLOT_RAND
    );
    expect(
      lakes.every((tile) => isLake(tile) && tile.terrain() instanceof Coast)
    ).to.equal(true);
  });

  it('should keep the lakes and the rivers of a world that was drawn', async (): Promise<void> => {
    const built = async (river: boolean): Promise<[Game, World]> => {
        const game = newGame(1),
          rows = island(20, 16);

        rows[12] = rows[12].slice(0, 14) + 'o' + rows[12].slice(15);

        const world = await worldOf(game, rows);

        if (river) {
          runAlong(world.get(10, 10), 'w', game.terrainFeatures);
        }

        game.rules.process(Shaped, world);

        return [game, world];
      },
      edgesIn = ([game, world]: [Game, World]): number =>
        (world.entries() as Tile[]).reduce(
          (total, tile) =>
            total +
            (featureOn(tile, River, game.terrainFeatures)?.edges().length ?? 0),
          0
        ) / 2,
      drawn = await built(true),
      bare = await built(false);

    expect(edgesIn(drawn)).to.equal(1);
    expect(edgesIn(bare)).to.be.greaterThan(5);
    [drawn, bare].forEach(([, world]) =>
      expect(
        (world.entries() as Tile[])
          .filter(isLake)
          .map((tile) => [tile.x(), tile.y()])
      ).to.eql([[14, 12]])
    );
  });

  it('should have no two Oases side by side', async (): Promise<void> => {
    const game = newGame(1),
      world = await worldOf(game, Array(40).fill('d'.repeat(40)));

    shapeFeatures(world, game.terrainFeatures, game.rng);

    const oases = (world.entries() as Tile[]).filter(
      (tile) => featureOn(tile, Oasis, game.terrainFeatures) !== null
    );

    expect(oases.length).to.be.greaterThan(20);
    expect(
      oases.some((tile) =>
        tile
          .getNeighbours()
          .some(
            (beside) => featureOn(beside, Oasis, game.terrainFeatures) !== null
          )
      )
    ).to.equal(false);
  });

  it('should make the same world from the same seed', async (): Promise<void> => {
    const drawn = async (seed: number): Promise<string> => {
      const [game, world] = await randomWorld(seed, [40, 24]);

      return world
        .entries()
        .map((tile: Tile) =>
          [
            tile.terrain().constructor.name,
            ...game.terrainFeatures
              .getByTerrain(tile.terrain())
              .map(
                (feature) =>
                  feature.constructor.name +
                  (feature instanceof River ? feature.edges().join('') : '')
              ),
          ].join('+')
        )
        .join();
    };

    expect(await drawn(5)).to.equal(await drawn(5));
    expect(await drawn(5)).not.to.equal(await drawn(6));
  });

  it('should make the largest world', async (): Promise<void> => {
    const [, world] = await randomWorld(1, [128, 80]);

    expect(world.entries().length).to.equal(128 * 80);
  }).timeout(20000);

  it('should offer the game’s six sizes', (): void => {
    expect(
      worldSizes
        .entries()
        .map((size: any) => [size.key(), size.width(), size.height()])
    ).to.eql([
      ['duel', 40, 24],
      ['tiny', 52, 32],
      ['small', 64, 40],
      ['normal', 84, 52],
      ['large', 104, 64],
      ['huge', 128, 80],
    ]);
  });
});
