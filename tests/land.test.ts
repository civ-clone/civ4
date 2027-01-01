import '../index';
import PickGenerator from '@civ-clone/core-world-generator/Rules/PickGenerator';
import { bodiesOf } from '../world/lib/landMasses';
import { forgetYields } from '../world/lib/forgetYields';
import { nearestSize } from '../world/lib/worldSize';
import { latitudeOf } from '../resources/lib/placeResources';
import {
  Coast,
  Desert,
  Grassland,
  Mountains,
  Ocean,
  Plains,
} from '../world/Terrains';
import { Coal, Corn, Gems, Gold, Horse, Iron } from '../resources/Resources';
import {
  Cottage,
  Farm,
  Fort,
  Lumbermill,
  Mine,
  Pasture,
  Railroad,
  Road,
  Town,
  Watermill,
  Windmill,
  Workshop,
} from '../improvements/TileImprovements';
import {
  Fallout,
  FloodPlains,
  Forest,
  Hill,
  Oasis,
  River,
  SeaIce,
} from '../world/TerrainFeatures';
import { Food, Production, Trade } from '../world/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import { featureOn, isRiverSide, riverBetween } from '../world/lib/onTile';
import { improvementTable, routeTable } from '../improvements/improvementTable';
import { resourceOn, resourceKnownTo } from '../resources/lib/resourceOn';
import Advance from '@civ-clone/core-science/Advance';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import City from '@civ-clone/core-city/City';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Generator from '@civ-clone/core-world-generator/Generator';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import World from '@civ-clone/core-world/World';
import { advanceOf } from '../science/advanceTable';
import { createRng } from '@civ-clone/core-random/Rng';
import { expect } from 'chai';
import placeResources from '../resources/lib/placeResources';
import { register as registerImprovements } from '../improvements/registerRules';
import { register as registerResources } from '../resources/registerRules';
import { register as registerWorld } from '../world/registerRules';
import { resourceTable } from '../resources/resourceTable';
import { runAlong } from '../world/lib/layRivers';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

const letters: { [letter: string]: typeof Terrain } = {
  g: Grassland,
  p: Plains,
  d: Desert,
  m: Mountains,
  o: Ocean,
  c: Coast,
};

interface Played {
  game: Game;
  at: (x: number, y: number) => Tile;
  player: Player;
  rival: Player;
  world: World;
  learn: (player: Player, ...keys: string[]) => void;
  own: (player: Player, ...tiles: Tile[]) => City;
}

const playOn = async (rows: string[], seed = 1): Promise<Played> => {
    class Drawn extends Generator {
      constructor() {
        super(rows.length, rows[0].length);
      }

      generate(): Promise<Terrain[]> {
        return Promise.resolve(
          [...rows.join('')].map((letter) => new letters[letter]())
        );
      }
    }

    const game = new Game({ rng: createRng(seed) });

    registerImprovements(game);
    registerResources(game);
    registerWorld(game);

    // Built with no rules, so that it stays as it's drawn.
    const world = new World(new Drawn(), new Game().rules, game.landMasses);

    await world.build();

    // Its tiles go by this game's rules after that.
    world.forEach((tile: Tile) => {
      (tile as unknown as { _ruleRegistry: Game['rules'] })._ruleRegistry =
        game.rules;
    });

    const [player, rival] = [0, 1].map(() => {
      const player = new Player(game.rules);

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
      world,
      at: (x, y) => world.get(x, y),
      learn: (by, ...keys) =>
        keys.forEach((key) => {
          const AdvanceType = advanceOf(key),
            research = game.playerResearch.getByPlayer(by);

          research.addAdvance(AdvanceType);
          game.rules.process(
            Complete,
            research,
            new (AdvanceType as new () => Advance)()
          );
        }),
      own: (by, ...tiles) => {
        const city = new City(by, tiles[0], 'City', game.rules);

        game.cities.register(city);

        tiles.forEach((tile) => game.extension(tileOwners).claim(tile, city));

        return city;
      },
    };
  },
  put = (
    { game }: Played,
    tile: Tile,
    ...types: (typeof TerrainFeature)[]
  ): void =>
    game.terrainFeatures.register(
      ...types.map((FeatureType) => new FeatureType(tile.terrain()))
    ),
  made = (tile: Tile, player: Player | null): number[] =>
    [Food, Production, Trade].map((YieldType) =>
      tile
        .yields(player)
        .filter((yielded) => yielded instanceof YieldType)
        .reduce((total, yielded) => total + yielded.value(), 0)
    ),
  can = (
    { game }: Played,
    tile: Tile,
    player: Player,
    Improvement: typeof TileImprovement
  ): boolean =>
    game.rules
      .get(Available)
      .some((rule) => rule.validate(tile, Improvement, player)),
  build = (
    { game }: Played,
    tile: Tile,
    Improvement: typeof TileImprovement
  ): TileImprovement => new Improvement(tile, game.rules),
  farmOn = (tile: Tile): Farm => new Farm(tile, new Game().rules),
  on = ({ game }: Played, tile: Tile): string[] =>
    game.tileImprovements
      .getByTile(tile)
      .map((improvement) => improvement.constructor.name)
      .sort(),
  meadow = (width = 8, height = 8): string[] =>
    Array(height).fill('g'.repeat(width));

describe('resources', (): void => {
  it('should have a class for each in the tables', (): void => {
    expect(resourceTable.length).to.equal(35);
    expect(
      resourceTable.every(({ resource }) => resource !== undefined)
    ).to.equal(true);
    expect(
      new Set(resourceTable.map(({ resource }) => resource)).size
    ).to.equal(resourceTable.length);
  });

  it('should be worth nothing to a player who can’t see it yet', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, learn, player, rival } = played,
      tile = at(1, 1);

    put(played, tile, Iron);

    expect(resourceOn(tile, game.terrainFeatures)?.entry.key).to.equal('Iron');
    expect(resourceKnownTo(tile, player, game)).to.equal(null);
    expect(made(tile, player)).to.eql([2, 0, 0]);

    learn(player, 'IronWorking');

    expect(made(tile, player)).to.eql([2, 1, 0]);
    expect(made(tile, rival)).to.eql([2, 0, 0]);

    // One that needs no learning is there for all.
    put(played, at(3, 3), Corn);
    expect([player, rival, null].map((by) => made(at(3, 3), by))).to.eql(
      Array(3).fill([3, 0, 0])
    );
  });

  it('should lay some on one continent, while there’s room', async (): Promise<void> => {
    const sea = 'o'.repeat(40),
      row = 'ooo' + 'g'.repeat(14) + 'oooooo' + 'g'.repeat(14) + 'ooo',
      lands = new Map<string, number[]>();

    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const played = await playOn(
          [
            ...Array(3).fill(sea),
            ...Array(12).fill(row),
            ...Array(3).fill(sea),
          ],
          seed
        ),
        { game, world } = played,
        land = (world.entries() as Tile[]).filter((tile) => tile.isLand());

      land
        .filter((tile, index) => index % 2 === 0)
        .forEach((tile) => put(played, tile, Hill));

      placeResources(world, game.terrainFeatures, game.rng);

      resourceTable.forEach(({ entry, resource }) => {
        const found = land.filter(
          (tile) =>
            resourceOn(tile, game.terrainFeatures)?.resource === resource
        );

        if (found.length > 1) {
          lands.set(entry.key, [
            ...(lands.get(entry.key) ?? []),
            new Set(found.map((tile) => tile.x() < 20)).size,
          ]);
        }
      });
    }

    // Each finds room for all it wants on one about half the time here, and by chance hardly ever would.
    const food = ['Corn', 'Cow', 'Pig'].flatMap((key) => lands.get(key)!);

    expect(food.length).to.equal(18);
    expect(food.filter((count) => count === 1).length).to.be.greaterThan(4);
    // Iron is on any.
    expect(lands.get('Iron')).to.eql(Array(6).fill(2));
  });

  it('should lay each where the game lets it be, and not beside another', async (): Promise<void> => {
    const wide = 60,
      rows = [
        ...Array(4).fill('o'.repeat(wide)),
        ...Array(12).fill(
          'oooc' +
            'g'.repeat(20) +
            'p'.repeat(12) +
            'cooooo' +
            'dddppgggggggggc'.padEnd(18, 'o')
        ),
        ...Array(4).fill('o'.repeat(wide)),
      ].map((row) => row.slice(0, wide)),
      played = await playOn(rows, 5),
      { game, world } = played,
      tiles = world.entries() as Tile[];

    tiles
      .filter((tile) => tile.isLand())
      .forEach((tile, index) => {
        if (index % 5 === 0) {
          put(played, tile, Hill);
        }
        if (index % 7 === 0 && !(tile.terrain() instanceof Desert)) {
          put(played, tile, Forest);
        }
      });

    placeResources(world, game.terrainFeatures, game.rng);

    const laid = tiles.filter(
      (tile) => resourceOn(tile, game.terrainFeatures) !== null
    );

    expect(laid.length).to.be.greaterThan(30);

    laid.forEach((tile) => {
      const { entry, resource } = resourceOn(tile, game.terrainFeatures)!,
        hill = featureOn(tile, Hill, game.terrainFeatures) !== null,
        wooded = featureOn(tile, Forest, game.terrainFeatures) !== null;

      expect(
        game.terrainFeatures
          .getByTerrain(tile.terrain())
          .filter((feature) =>
            resourceTable.some(({ resource }) => feature instanceof resource)
          ).length
      ).to.equal(1);

      if (tile.isLand()) {
        expect(hill ? entry.hills : entry.flatlands, entry.key).to.equal(true);
        expect(wooded, entry.key).to.equal(
          wooded && entry.featureBooleans?.Forest === 1
        );
      }

      tile
        .getNeighbours()
        .forEach((beside) =>
          expect([undefined, resource], entry.key).to.include(
            resourceOn(beside, game.terrainFeatures)?.resource
          )
        );
    });

    // And a whale is never where no city could reach it.
    expect(
      laid
        .filter((tile) => tile.isWater())
        .every((tile) =>
          tile
            .getSurroundingArea(2)
            .entries()
            .some((near) => near.isLand())
        )
    ).to.equal(true);
  });

  it('should go by latitude, rivers, the size of the land and who plays', async (): Promise<void> => {
    const totals = new Map<string, { found: number; beside: number }>();

    for (const seed of [1, 2, 3]) {
      const game = new Game({ rng: createRng(seed) });

      registerImprovements(game);
      registerWorld(game);

      const [Picked] = game.rules.process(PickGenerator) as any[],
        world = new World(
          new Picked(52, 84, { topologyId: 'square' }),
          game.rules,
          game.landMasses
        );

      await world.build();
      placeResources(world, game.terrainFeatures, game.rng);

      const tiles = world.entries() as Tile[],
        bodies = bodiesOf(world),
        sizeOf = (tile: Tile): number =>
          bodies.find((body) => body.has(tile))!.size;

      resourceTable.forEach(({ entry, resource }) => {
        const found = tiles.filter(
            (tile) =>
              resourceOn(tile, game.terrainFeatures)?.resource === resource
          ),
          total = totals.get(entry.key) ?? { found: 0, beside: 0 };

        totals.set(entry.key, {
          found: total.found + found.length,
          beside:
            total.beside +
            found.filter((tile) =>
              tile.getNeighbours().some((beside) => found.includes(beside))
            ).length,
        });

        found.forEach((tile) => {
          expect(latitudeOf(tile, world), entry.key).to.be.within(
            entry.minLatitude ?? 0,
            entry.maxLatitude ?? 90
          );
          expect(
            entry.noRiverSide && isRiverSide(tile, game.terrainFeatures),
            entry.key
          ).not.to.equal(true);
          expect(sizeOf(tile), entry.key).to.be.at.least(
            entry.minAreaSize ?? 0
          );
        });

        // No more at sea than the share of them that may be.
        if (entry.minLandPercent && found.length > 0) {
          expect(
            (found.filter((tile) => tile.isLand()).length / found.length) * 100,
            entry.key
          ).to.be.at.least(entry.minLandPercent);
        }

        // As many as the players on a world this size want, for those that go by nothing else.
        if (entry.player && !entry.tilesPer) {
          const players = nearestSize(tiles.length).defaultPlayers,
            most =
              (((entry.constAppearance ?? 0) +
                (entry.rands?.randApp1 ?? 0) +
                (entry.rands?.randApp2 ?? 0)) *
                players *
                entry.player) /
              10000;

          expect(found.length, entry.key).to.be.at.most(Math.max(1, most));
        }
      });
    }

    // Iron for about each of them, and what grows in groups does.
    expect(totals.get('Iron')!.found).to.be.greaterThan(3 * 3);

    const grouped = resourceTable
      .filter(({ entry }) => entry.groupRange)
      .map(({ entry }) => totals.get(entry.key)!);

    expect(
      grouped.reduce((total, { beside }) => total + beside, 0) /
        grouped.reduce((total, { found }) => total + found, 0)
    ).to.be.greaterThan(0.3);
  }).timeout(60000);
});

describe('improvements', (): void => {
  it('should have all a player can build, each with a class and an advance', (): void => {
    expect(improvementTable.length).to.equal(21);
    expect(routeTable.map(({ improvement }) => improvement)).to.eql([
      Road,
      Railroad,
    ]);
    expect(
      improvementTable
        .filter(({ build }) => build === null)
        .map(({ entry }) => entry.key)
    ).to.eql(['Hamlet', 'Village', 'Town']);
    expect(defaultGame.availableTileImprovements.length).to.equal(23);
  });

  it('should need the advance, the land to be theirs, and a place for it', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, learn, own, player, rival } = played,
      hill = at(3, 3),
      flat = at(4, 4);

    put(played, hill, Hill);

    expect(can(played, hill, player, Mine)).to.equal(false);
    learn(player, 'Mining');
    expect(can(played, hill, player, Mine)).to.equal(false);

    own(player, at(1, 1), hill, flat);
    expect(can(played, hill, player, Mine)).to.equal(true);
    expect(can(played, flat, player, Mine)).to.equal(false);

    learn(rival, 'Mining');
    expect(can(played, hill, rival, Mine)).to.equal(false);

    build(played, hill, Mine);
    expect(can(played, hill, player, Mine)).to.equal(false);

    // Nothing is built on a city's own tile.
    learn(player, 'Pottery');
    expect(can(played, at(1, 1), player, Cottage)).to.equal(false);
    expect(can(played, flat, player, Cottage)).to.equal(true);
  });

  it('should have a road on anybody’s land, and a Fort on nobody’s', async (): Promise<void> => {
    const played = await playOn(['mggg', ...meadow(4, 5)]),
      { at, learn, own, player, rival } = played;

    learn(player, 'TheWheel', 'Mathematics', 'Railroad');
    own(rival, at(1, 1), at(2, 2));

    expect(can(played, at(2, 2), player, Road)).to.equal(true);
    expect(can(played, at(0, 0), player, Road)).to.equal(false);
    expect(can(played, at(2, 2), player, Fort)).to.equal(false);
    expect(can(played, at(3, 4), player, Fort)).to.equal(true);

    build(played, at(2, 2), Road);
    build(played, at(2, 2), Cottage);
    expect(can(played, at(2, 2), player, Road)).to.equal(false);
    expect(can(played, at(2, 2), player, Railroad)).to.equal(true);

    build(played, at(2, 2), Railroad);
    expect(on(played, at(2, 2))).to.eql(['Cottage', 'Railroad']);
    expect(can(played, at(2, 2), player, Road)).to.equal(false);
  });

  it('should clear the woods for most things, and only by who knows how', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, learn, own, player } = played,
      tile = at(2, 2),
      wooded = (): boolean =>
        featureOn(tile, Forest, game.terrainFeatures) !== null;

    own(player, at(0, 0), tile);
    put(played, tile, Forest);
    learn(player, 'Pottery', 'ReplaceableParts');

    expect(can(played, tile, player, Cottage)).to.equal(false);
    expect(can(played, tile, player, Lumbermill)).to.equal(true);

    build(played, tile, Lumbermill);
    expect(wooded()).to.equal(true);
    expect(made(tile, player)).to.eql([2, 2, 0]);

    learn(player, 'BronzeWorking');
    expect(can(played, tile, player, Cottage)).to.equal(true);

    build(played, tile, Cottage);
    expect(wooded()).to.equal(false);
    expect(on(played, tile)).to.eql(['Cottage']);
    expect(made(tile, player)).to.eql([2, 0, 1]);
  });

  it('should have a resource worked wherever it is, by who can see it', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, learn, own, player } = played,
      tile = at(2, 2);

    own(player, at(0, 0), tile);
    put(played, tile, Coal);
    learn(player, 'Mining');

    expect(can(played, tile, player, Mine)).to.equal(false);
    learn(player, 'SteamPower');
    expect(can(played, tile, player, Mine)).to.equal(true);

    build(played, tile, Mine);
    // Its ground, its coal, a mine, and the coal mined.
    expect(made(tile, player)).to.eql([2, 4, 0]);
    build(played, tile, Railroad);
    expect(made(tile, player)).to.eql([2, 5, 0]);

    // A Pasture is nowhere without its animals.
    learn(player, 'AnimalHusbandry');
    expect(can(played, at(0, 0), player, Pasture)).to.equal(false);
  });

  it('should water farms from a river, and on from farm to farm once its owner knows how', async (): Promise<void> => {
    const played = await playOn(meadow(14, 9)),
      { at, learn, own, player } = played,
      row = [2, 3, 4, 5, 6].map((x) => at(x, 4));

    own(player, at(12, 0), ...row);
    learn(player, 'Agriculture');
    runAlong(row[0], 'w', played.game.terrainFeatures);

    expect(row.map((tile) => can(played, tile, player, Farm))).to.eql([
      true,
      false,
      false,
      false,
      false,
    ]);

    build(played, row[0], Farm);
    expect(made(row[0], player)).to.eql([3, 0, 1]);
    expect(can(played, row[1], player, Farm)).to.equal(false);

    learn(player, 'CivilService');
    expect(can(played, row[1], player, Farm)).to.equal(true);
    expect(can(played, row[2], player, Farm)).to.equal(false);

    row.slice(1).forEach((tile) => {
      expect(can(played, tile, player, Farm)).to.equal(true);
      build(played, tile, Farm);
    });
    expect(row.map((tile) => made(tile, player)[0])).to.eql([3, 3, 3, 3, 3]);

    // The chain broken, those beyond it are dry.
    played.game.rules.process(
      Pillaged,
      row[2],
      played.game.tileImprovements.getByTile(row[2])[0]
    );
    expect(row.map((tile) => made(tile, player)[0])).to.eql([3, 3, 2, 2, 2]);

    // Biology farms dry land too.
    learn(player, 'Biology');
    expect(made(row[4], player)).to.eql([3, 0, 0]);
    expect(can(played, row[2], player, Farm)).to.equal(true);
  });

  it('should have water go on through a city, and only on its owner’s farms', async (): Promise<void> => {
    const played = await playOn(meadow(14, 9)),
      { at, game, learn, own, player, rival } = played,
      [wet, town, beyond] = [2, 3, 4].map((x) => at(x, 4)),
      foodOf = (tile: Tile): number => made(tile, player)[0];

    learn(player, 'Agriculture', 'CivilService');
    runAlong(wet, 'w', game.terrainFeatures);

    const first = own(player, at(12, 0), wet, town, beyond);

    [wet, beyond].forEach((tile) => build(played, tile, Farm));
    expect([wet, beyond].map(foodOf)).to.eql([3, 2]);

    // Founded between them, it carries the water across.
    const city = own(player, town);

    expect(foodOf(beyond)).to.equal(3);

    city.destroy();
    expect(foodOf(beyond)).to.equal(2);

    // And so does a farm, until somebody who doesn't know how holds it.
    build(played, town, Farm);
    expect(foodOf(beyond)).to.equal(3);

    const owners = game.extension(tileOwners),
      theirs = own(rival, at(12, 8));

    owners.release(town);
    owners.claim(town, theirs);

    expect(foodOf(beyond)).to.equal(2);
    owners.release(town);
    owners.claim(town, first);
    expect(foodOf(beyond)).to.equal(3);

    // No water crosses a hill with a city on it.
    const hill = await playOn(meadow(14, 9)),
      [a, b, c] = [2, 3, 4].map((x) => hill.at(x, 4));

    put(hill, b, Hill);
    hill.learn(hill.player, 'Agriculture', 'CivilService');
    runAlong(a, 'w', hill.game.terrainFeatures);
    hill.own(hill.player, hill.at(12, 0), a, c);
    [a, c].forEach((tile) => build(hill, tile, Farm));
    hill.own(hill.player, b);
    expect(made(c, hill.player)[0]).to.equal(2);
  });

  it('should have farms that change hands go by who has them now', async (): Promise<void> => {
    const played = await playOn(meadow(14, 9)),
      { at, learn, own, player, rival } = played,
      row = [2, 3, 4, 5].map((x) => at(x, 4)),
      foodFor = (who: Player): number[] =>
        row.map((tile) => made(tile, who)[0]);

    learn(player, 'Agriculture', 'CivilService');
    learn(rival, 'Agriculture');
    runAlong(row[0], 'w', played.game.terrainFeatures);

    const city = own(player, at(12, 0), ...row);

    row.forEach((tile) => build(played, tile, Farm));
    expect(foodFor(player)).to.eql([3, 3, 3, 3]);
    expect(foodFor(rival)).to.eql([3, 3, 3, 3]);

    // The water no longer goes on: what's beside the river still has it.
    city.capture(rival);
    expect(foodFor(rival)).to.eql([3, 2, 2, 2]);

    city.transfer(player);
    expect(foodFor(player)).to.eql([3, 3, 3, 3]);
  });

  it('should have a lake that’s new water what’s beside it', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, learn, own, player } = played,
      farm = at(4, 4);

    learn(player, 'Agriculture', 'Biology');
    own(player, at(0, 0), farm);
    build(played, farm, Farm);

    const dry = made(farm, player)[0];

    at(5, 4).setTerrain(new Coast());
    expect(made(farm, player)[0]).to.equal(dry + 1);
  });

  it('should be quick about the water of a great many farms', async (): Promise<void> => {
    const played = await playOn(meadow(24, 24)),
      { at, game, learn, own, player, world } = played,
      tiles = (world.entries() as Tile[]).filter((tile) => tile !== at(0, 0));

    learn(player, 'Agriculture', 'CivilService');
    own(player, at(0, 0), ...tiles);
    runAlong(at(1, 1), 'w', game.terrainFeatures);
    tiles.forEach((tile) => game.tileImprovements.register(farmOn(tile)));

    const started = Date.now();

    build(played, at(0, 0), Road);
    forgetYields(game, ...tiles);
    expect(tiles.every((tile) => made(tile, player)[0] === 3)).to.equal(true);
    // A second would be slow. Worked out for each farm alone, it took many.
    expect(Date.now() - started).to.be.lessThan(4000);
  });

  it('should need flat land with food to farm, or a resource', async (): Promise<void> => {
    const played = await playOn(['gdgggggg', ...meadow()]),
      { at, game, learn, own, player } = played,
      [flat, desert, hill] = [at(0, 0), at(1, 0), at(4, 4)];

    put(played, hill, Hill);
    own(player, at(7, 7), flat, desert, hill, at(1, 1));
    learn(player, 'Agriculture', 'Pottery', 'MetalCasting');
    [flat, desert, hill].forEach((tile) =>
      runAlong(tile, 'w', game.terrainFeatures)
    );

    // Each has fresh water, which would do for the ground, but a desert has no food and a hill isn't flat.
    expect(
      [flat, desert, hill].map((tile) => can(played, tile, player, Farm))
    ).to.eql([true, false, false]);
    expect(
      [flat, desert, hill].map((tile) => can(played, tile, player, Workshop))
    ).to.eql([true, false, false]);

    // Flood Plains have the food, and the water, for a Cottage.
    expect(can(played, desert, player, Cottage)).to.equal(false);
    put(played, desert, FloodPlains);
    expect(can(played, desert, player, Cottage)).to.equal(true);
  });

  it('should earn more by a river where it says so, and never less than nothing', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, learn, own, player } = played,
      [by, away, spoilt] = [at(2, 2), at(5, 5), at(2, 5)];

    learn(player, 'ReplaceableParts', 'MetalCasting');
    own(player, at(7, 7), by, away, spoilt);
    runAlong(by, 'w', game.terrainFeatures);
    [by, away].forEach((tile) => {
      put(played, tile, Forest);
      build(played, tile, Lumbermill);
    });
    expect(made(by, player)[2] - made(away, player)[2]).to.equal(1);

    put(played, spoilt, Fallout);
    build(played, spoilt, Workshop);
    expect(made(spoilt, player)[0]).to.equal(0);
  });

  it('should have a mill on one side of a stretch of river, not both', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, learn, own, player } = played,
      [west, east] = [at(3, 3), at(4, 3)];

    own(player, at(0, 0), west, east);
    learn(player, 'Machinery');
    expect(can(played, west, player, Watermill)).to.equal(false);

    runAlong(west, 'e', game.terrainFeatures);
    expect(riverBetween(west, east, game.terrainFeatures)).to.equal(true);
    expect(can(played, west, player, Watermill)).to.equal(true);

    build(played, west, Watermill);
    expect(can(played, east, player, Watermill)).to.equal(false);

    runAlong(east, 'n', game.terrainFeatures);
    expect(can(played, east, player, Watermill)).to.equal(true);
  });

  it('should make more as more is known', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, learn, player, rival } = played;

    build(played, at(1, 1), Workshop);
    expect(made(at(1, 1), player)).to.eql([1, 1, 0]);
    learn(player, 'Guilds', 'Chemistry');
    expect(made(at(1, 1), player)).to.eql([1, 3, 0]);
    expect(made(at(1, 1), rival)).to.eql([1, 1, 0]);

    put(played, at(3, 3), Hill);
    build(played, at(3, 3), Windmill);
    expect(made(at(3, 3), player)).to.eql([2, 1, 1]);

    // A mine on gems costs some of what it digs.
    put(played, at(5, 5), Gems);
    build(played, at(5, 5), Mine);
    expect(made(at(5, 5), player)).to.eql([2, 1, 6]);
  });

  it('should leave a Village where a Town is pillaged, and in the end nothing', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, learn, own, player } = played,
      tile = at(2, 2);

    own(player, at(0, 0), tile);
    learn(player, 'Pottery', 'PrintingPress');
    build(played, tile, Road);
    build(played, tile, Town);
    expect(made(tile, player)).to.eql([2, 0, 5]);
    expect(can(played, tile, player, Cottage)).to.equal(false);

    const left = [1, 2, 3, 4].map(() => {
      game.rules.process(
        Pillaged,
        tile,
        game.tileImprovements
          .getByTile(tile)
          .find((improvement) => !(improvement instanceof Road))!
      );

      return on(played, tile);
    });

    expect(left).to.eql([
      ['Road', 'Village'],
      ['Hamlet', 'Road'],
      ['Cottage', 'Road'],
      ['Road'],
    ]);
    expect(made(tile, player)).to.eql([2, 0, 0]);
  });

  it('should have nobody work frozen sea, and nothing built on an Oasis', async (): Promise<void> => {
    const played = await playOn(['ccdd', 'ccdd', 'ccdd', 'ccdd']),
      { at, learn, own, player } = played;

    put(played, at(0, 0), SeaIce);
    expect(made(at(0, 0), player)).to.eql([0, 0, 0]);

    put(played, at(2, 2), Oasis);
    own(player, at(3, 0), at(2, 2));
    learn(player, 'Mathematics');
    expect(can(played, at(2, 2), player, Fort)).to.equal(false);
  });

  it('should keep what’s over a tile whose ground changes', async (): Promise<void> => {
    const played = await playOn(meadow()),
      { at, game, player } = played,
      tile = at(2, 2);

    put(played, tile, Hill, Horse);
    runAlong(tile, 'n', game.terrainFeatures);
    made(tile, player);
    tile.setTerrain(new Plains());

    expect(featureOn(tile, River, game.terrainFeatures)?.edges()).to.eql(['n']);
    expect(made(tile, player)).to.eql([0, 2, 1]);
  });
});
