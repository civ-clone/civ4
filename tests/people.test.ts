import '../index';
import {
  CoalPlant,
  Factory,
  Forge,
  Granary,
  HydroPlant,
  Library,
  RecyclingCenter,
  Theatre,
} from '../buildings/Buildings';
import { Internet } from '../projects/Projects';
import { SpaceshipEngine } from '@civ-clone/base-spaceship/lib/Parts';
import {
  Coal,
  Copper,
  Gems,
  Iron,
  Marble,
  Wheat,
} from '../resources/Resources';
import { Coast, Grassland, Mountains, Ocean } from '../world/Terrains';
import { Culture as CultureRate, Tax } from '../trade-rate/TradeRates';
import { Farm, Mine, Railroad, Road } from '../improvements/TileImprovements';
import { Forest, Jungle, River, SeaIce } from '../world/TerrainFeatures';
import { GlobeTheatre, NationalPark } from '../buildings/NationalWonders';
import { HangingGardens, NotreDame } from '../buildings/Wonders';
import { Happiness, Unhappiness } from '../happiness/Yields';
import { Health, Unhealthiness } from '../health/Yields';
import { Gold, Production } from '../city/Yields';
import { Settlers, Warrior } from '../unit/Units';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import TileImprovementAvailable from '@civ-clone/core-tile-improvement/Rules/Available';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import { isInReach, resourcesOf } from '../network/lib/resources';
import { networkOf } from '../network/lib/network';
import { percentOf, productionModifiers } from '../city/lib/modifiers';
import { play as playPeople } from './lib/play';
import { riverJoins } from '../world/lib/riverJoins';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

const play = async (...args: Parameters<typeof playPeople>) => {
  const played = await playPeople(...args),
    { at, found, game, makes } = played;

  return {
    ...played,
    build: (city: City, ...types: (typeof CityImprovement)[]): void =>
      types.forEach((Type) => void new Type(city, game.rules)),
    lay: (
      Type: typeof TerrainFeature,
      x: number,
      y: number,
      ...edges: string[]
    ): void =>
      void game.terrainFeatures.register(
        new (Type as any)(at(x, y).terrain(), edges)
      ),
    improve: (
      Type: typeof TileImprovement,
      ...places: [x: number, y: number][]
    ): void => places.forEach(([x, y]) => void new Type(at(x, y), game.rules)),
    claim: (city: City, ...places: [x: number, y: number][]): void =>
      places.forEach(([x, y]) =>
        game.extension(tileOwners).claim(at(x, y), city)
      ),
    /** A city of a size, on land of its own. */
    town: (player: Player, x: number, y: number, size = 1): City => {
      const city = found(player, x, y);

      for (let people = 1; people < size; people++) {
        game.cityGrowth.getByCity(city).grow();
      }

      game.extension(tileOwners).claim(at(x, y), city);

      return city;
    },
    has: (city: City): string[] => [...resourcesOf(city, game)].sort(),
    joined: (city: City, other: City): boolean =>
      networkOf(game).groupAt(city.player(), city.tile())!.cities.has(other),
    nextTurn: (): void => void game.turn.increment(),
    mood: (city: City): [number, number] => [
      makes(city, Happiness),
      makes(city, Unhappiness),
    ],
    wellbeing: (city: City): [number, number] => [
      makes(city, Health),
      makes(city, Unhealthiness),
    ],
    atWork: (city: City): number => game.workedTiles.getByCity(city).length - 1,
  };
};

describe('trade', (): void => {
  it('should go by road, and take with it what’s been made use of', async (): Promise<void> => {
    const { claim, has, improve, joined, lay, learn, nextTurn, player, town } =
        await play(),
      city = town(player, 1, 1),
      other = town(player, 5, 1);

    lay(Iron, 3, 1);
    claim(city, [3, 1]);
    learn(player, 'IronWorking');
    improve(Road, [2, 1], [3, 1]);
    expect(joined(city, other)).to.equal(false);
    improve(Road, [4, 1]);
    expect(joined(city, other)).to.equal(true);
    expect(has(city)).to.eql([]);
    improve(Mine, [3, 1]);
    // It can be seen, but nobody knows how to mine it.
    expect(has(city)).to.eql([]);
    learn(player, 'Mining');
    expect([has(city), has(other)]).to.eql([['Iron'], ['Iron']]);

    // Nobody's land is nobody's iron.
    claim(town(player, 1, 5), [3, 1]);
    nextTurn();
    expect(has(city)).to.eql(['Iron']);
  });

  it('should go along rivers and coasts, and from either to the other', async (): Promise<void> => {
    const { at, game, joined, lay, learn, nextTurn, place, player, town } =
        await play(1, (x, y) =>
          y === 6 ? new Coast() : y === 3 ? new Mountains() : new Grassland()
        ),
      city = town(player, 1, 1),
      along = town(player, 5, 1),
      port = town(player, 5, 5),
      second = town(player, 1, 5);

    // North of 1 to 5, and then south past the mountains to the sea.
    [1, 2, 3, 4, 5].forEach((x) => lay(River, x, 1, 's'));
    expect(joined(city, along)).to.equal(false);
    expect(joined(port, second)).to.equal(false);
    learn(player, 'Sailing');
    expect(joined(city, along)).to.equal(true);
    expect(joined(port, second)).to.equal(true);
    expect(joined(city, port)).to.equal(false);

    // Along the east of the last column, past the mountain, to the water.
    [1, 2, 3, 4, 5].forEach((y) => lay(River, 6, y, 'w'));
    nextTurn();
    expect(joined(city, port)).to.equal(true);
    expect(riverJoins(at(6, 4), at(6, 5), game.terrainFeatures)).to.equal(true);
    expect(riverJoins(at(6, 4), at(7, 4), game.terrainFeatures)).to.equal(
      false
    );
    expect(place(Warrior, player, 1, 1).player() === player).to.equal(true);
  });

  it('should not go through ice', async (): Promise<void> => {
    const { joined, lay, learn, nextTurn, player, town } = await play(1, (x) =>
        x === 3 || x === 8
          ? new Coast()
          : x === 5
          ? new Mountains()
          : new Grassland()
      ),
      city = town(player, 2, 1),
      other = town(player, 4, 5);

    learn(player, 'Sailing');
    expect(joined(city, other)).to.equal(true);
    lay(SeaIce, 3, 3);
    lay(SeaIce, 3, 6);
    nextTurn();
    expect(joined(city, other)).to.equal(false);
  });

  it('should not go from a road to the sea, but by a city', async (): Promise<void> => {
    const { improve, joined, learn, player, town } = await play(1, (x) =>
        x > 3 ? new Coast() : new Grassland()
      ),
      inland = town(player, 1, 1),
      port = town(player, 3, 5);

    learn(player, 'Sailing');
    improve(Road, [2, 1], [3, 1]);
    expect(joined(inland, port)).to.equal(false);
    improve(Road, [3, 2], [3, 3], [3, 4]);
    expect(joined(inland, port)).to.equal(true);
  });

  it('should go through others’ land while there’s peace, and nowhere that’s not been seen', async (): Promise<void> => {
    const { claim, game, improve, joined, nextTurn, player, rival, town } =
        await play(),
      city = town(player, 1, 1),
      other = town(player, 5, 1),
      theirs = town(rival, 3, 3);

    improve(Road, [2, 1], [3, 1], [4, 1]);
    claim(theirs, [3, 1]);
    nextTurn();
    expect(joined(city, other)).to.equal(false);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(joined(city, other)).to.equal(true);
  });

  it('should let a railroad be laid where there’s Coal or Oil to be had', async (): Promise<void> => {
    const { at, build, claim, game, improve, lay, learn, player, town } =
        await play(),
      city = town(player, 1, 1),
      mayLay = (x: number, y: number): boolean =>
        game.rules
          .get(TileImprovementAvailable)
          .some((rule) => rule.validate(at(x, y), Railroad as any, player));

    learn(player, 'Mining', 'SteamPower', 'Railroad');
    improve(Road, [2, 1], [3, 1], [4, 1]);
    expect(mayLay(2, 1)).to.equal(false);
    lay(Coal, 1, 2);
    claim(city, [1, 2]);
    improve(Mine, [1, 2]);
    improve(Road, [1, 2]);
    expect(isInReach('Coal', at(5, 1), player, game)).to.equal(true);
    expect([mayLay(2, 1), mayLay(5, 1), mayLay(7, 1)]).to.eql([
      true,
      true,
      false,
    ]);
    build(city, Library);
  });

  it('should bring what some things are built with, and run on', async (): Promise<void> => {
    const { build, claim, game, improve, lay, learn, makes, player, town } =
        await play(),
      city = town(player, 1, 1),
      percent = (Item: unknown = null): number =>
        percentOf(productionModifiers(city, Item as any, game));

    build(city, Factory, CoalPlant);
    expect([percent(), percent(HangingGardens), percent(NotreDame)]).to.eql([
      125, 125, 125,
    ]);
    learn(player, 'Mining', 'Masonry', 'SteamPower');
    lay(Coal, 1, 2);
    lay(Marble, 2, 1);
    claim(city, [1, 2], [2, 1]);
    improve(Mine, [1, 2]);
    improve(Road, [1, 2]);
    // It runs on it, and the Factory makes half as much again.
    expect(percent()).to.equal(175);
    expect(makes(city, Production)).to.equal(1);

    // A project as much as a building.
    expect(percent(Internet)).to.equal(175);
    learn(player, 'BronzeWorking');
    lay(Copper, 0, 1);
    claim(city, [0, 1]);
    improve(Mine, [0, 1]);
    improve(Road, [0, 1]);
    expect(percent(Internet)).to.equal(275);
    expect(percent(SpaceshipEngine)).to.equal(175);
  });
});

describe('happiness', (): void => {
  it('should be less the more people there are, and with nobody to guard them', async (): Promise<void> => {
    const { atWork, mood, place, player, town } = await play(),
      city = town(player, 2, 2);

    // Four of everybody's, and its Palace's.
    expect(mood(city)).to.eql([5, 1]);

    const larger = town(player, 5, 4, 6);

    // A third as many again.
    expect(mood(larger)).to.eql([4, 8]);
    expect(atWork(larger)).to.equal(2);
    place(Settlers, player, 5, 4);
    expect(mood(larger)).to.eql([4, 8]);
    place(Warrior, player, 5, 4);
    expect(mood(larger)).to.eql([4, 6]);
  });

  it('should be seen to before anything’s collected, and as a guard comes or goes', async (): Promise<void> => {
    const { atWork, game, makes, place, player, town } = await play(),
      city = town(player, 2, 2, 6),
      guard = place(Warrior, player, 2, 2),
      treasury = game.playerTreasuries.getByPlayer(player)[0],
      guarded = atWork(city);

    guard.destroy();

    const alone = atWork(city);

    expect(alone).to.be.lessThan(guarded);
    place(Warrior, player, 2, 2);
    expect(atWork(city)).to.equal(guarded);

    // Nobody says it's gone.
    game.units.unregister(...game.units.getByPlayer(player));
    game.playerTradeRates.getByPlayer(player).setAll([[Tax, 100]]);
    game.rules.process(TurnStart, player);
    expect(atWork(city)).to.equal(alone);
    expect(treasury.value()).to.equal(makes(city, Gold));
  });

  it('should have those who are angry stop, and go back to work once they aren’t', async (): Promise<void> => {
    const { at, atWork, build, game, place, player, town } = await play(),
      city = town(player, 2, 2, 6),
      guard = place(Warrior, player, 3, 2);

    expect(atWork(city)).to.equal(3);

    const [going] = guard
      .actions(at(2, 2))
      .filter((action) => action.constructor.name === 'Move');

    going.perform();
    expect(atWork(city)).to.equal(5);
    guard.destroy();
    game.rules.process(TurnStart, player);
    expect(atWork(city)).to.equal(3);
    build(city, GlobeTheatre);
    game.rules.process(TurnStart, player);
    expect(atWork(city)).to.equal(6);
  });

  it('should come of luxuries, and more where there’s a use for them', async (): Promise<void> => {
    const { build, claim, improve, lay, learn, mood, player, town } =
        await play(),
      city = town(player, 2, 2);

    learn(player, 'Mining');
    lay(Gems, 2, 3);
    claim(city, [2, 3]);
    improve(Mine, [2, 3]);
    improve(Road, [2, 3]);
    expect(mood(city)).to.eql([6, 1]);
    build(city, Forge);
    expect(mood(city)).to.eql([7, 1]);
  });

  it('should come of culture in a Theatre, and of Notre Dame to all on the same land', async (): Promise<void> => {
    const { build, game, learn, mood, player, town } = await play(1, (x) =>
        x === 4 || x === 8 ? new Ocean() : new Grassland()
      ),
      city = town(player, 1, 1),
      near = town(player, 1, 5),
      over = town(player, 7, 1);

    learn(player, 'Drama');
    build(city, Theatre);
    game.playerTradeRates.getByPlayer(player).setAll([
      [CultureRate, 30],
      [Tax, 70],
    ]);
    expect(mood(city)[0]).to.equal(8);
    build(near, NotreDame);
    expect([city, near, over].map((each) => mood(each)[0])).to.eql([10, 6, 4]);
  });
});

describe('health', (): void => {
  it('should come of fresh water, woods and food, and go with people, jungle and smoke', async (): Promise<void> => {
    const { build, claim, improve, lay, learn, player, town, wellbeing } =
        await play(),
      city = town(player, 2, 2, 3);

    expect(wellbeing(city)).to.eql([2, 3]);
    lay(River, 2, 2, 'n');
    expect(wellbeing(city)).to.eql([4, 3]);

    // A half for each wood, and a quarter for each jungle.
    lay(Forest, 1, 1);
    expect(wellbeing(city)).to.eql([4, 3]);
    lay(Forest, 2, 1);
    expect(wellbeing(city)).to.eql([5, 3]);
    [0, 1, 2, 3].forEach((y) => lay(Jungle, 3, y));
    expect(wellbeing(city)).to.eql([5, 4]);

    learn(player, 'Agriculture');
    lay(Wheat, 2, 3);
    claim(city, [2, 3]);
    improve(Farm, [2, 3]);
    improve(Road, [2, 3]);
    expect(wellbeing(city)).to.eql([6, 4]);
    build(city, Granary);
    expect(wellbeing(city)).to.eql([7, 4]);
    build(city, Forge);
    expect(wellbeing(city)).to.eql([7, 5]);
    build(city, RecyclingCenter);
    expect(wellbeing(city)).to.eql([7, 4]);
  });

  it('should have people who are ill eat more', async (): Promise<void> => {
    const { build, makes, player, town } = await play(),
      city = town(player, 2, 2, 2),
      { Food } = await import('../city/Yields'),
      before = makes(city, Food);

    build(city, Forge, Factory);
    // Two people, and two of these, with two to make up for them.
    expect(makes(city, Food)).to.equal(before - 2);
    build(city, NationalPark);
    expect(makes(city, Food)).to.equal(before);
  });

  it('should suffer for electricity, and less for clean', async (): Promise<void> => {
    const { build, claim, improve, lay, learn, player, town, wellbeing } =
        await play(),
      city = town(player, 2, 2);

    learn(player, 'Mining', 'SteamPower');
    build(city, CoalPlant);
    expect(wellbeing(city)).to.eql([2, 1]);
    lay(Coal, 2, 3);
    claim(city, [2, 3]);
    improve(Mine, [2, 3]);
    improve(Road, [2, 3]);
    expect(wellbeing(city)).to.eql([2, 5]);
    build(city, HydroPlant);
    expect(wellbeing(city)).to.eql([2, 3]);
  });

  it('should come of the Hanging Gardens to everybody', async (): Promise<void> => {
    const { build, player, rival, town, wellbeing } = await play(),
      cities = [town(player, 1, 1), town(player, 5, 1), town(rival, 3, 5)];

    build(cities[1], HangingGardens);
    expect(cities.map((city) => wellbeing(city)[0])).to.eql([3, 3, 2]);
  });
});
