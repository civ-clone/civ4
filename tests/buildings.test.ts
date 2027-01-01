import {
  Barracks,
  CityWalls,
  Courthouse,
  ForbiddenPalace,
  Granary,
  Madrassa,
  Library,
  MoaiStatues,
  NationalEpic,
  Palace,
  Pyramids,
  Theatre,
  University,
} from '../buildings/Buildings';
import { Coast, Grassland, Ocean } from '../world/Terrains';
import { buildingTable, knownBuilding } from '../buildings/buildingTable';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { Deity, Settler } from '../difficulty/Difficulties';
import { River } from '../world/TerrainFeatures';
import { Warrior } from '../unit/Units';
import { buildItems } from '../buildings/registerAvailableBuildItems';
import { expect } from 'chai';
import {
  experienceDependencies,
  gainExperience,
  takeLevel,
} from '@civ-clone/base-unit-experience/experience';
import { play } from './lib/play';

type Played = Awaited<ReturnType<typeof play>>;

const build = (
    { game }: Played,
    city: City,
    ...types: (typeof CityImprovement)[]
  ): void => types.forEach((Type) => void new Type(city, game.rules)),
  has = ({ game }: Played, city: City): string[] =>
    game.cityImprovements
      .getByCity(city)
      .map((building) => building.constructor.name)
      .sort(),
  // The world is two tiles of sea wide at its edge, which is sea enough.
  seaside = () =>
    play(1, (x) =>
      x === 8 ? new Ocean() : x === 7 ? new Coast() : new Grassland()
    );

describe('buildings', (): void => {
  it('should each be known, and called by a name of its own', (): void => {
    buildingTable.forEach(({ building, entry }) => {
      expect(building, entry.key).to.be.a('function');
      expect(knownBuilding(building)!.entry === entry, entry.key).to.equal(
        true
      );
    });
    expect(
      new Set(buildingTable.map(({ building }) => building.name)).size
    ).to.equal(buildingTable.length);
  });

  it('should be offered once a civilization knows how', async (): Promise<void> => {
    const { builds, found, learn, player } = await play(),
      city = found(player, 2, 2);

    expect(builds(city)).to.eql(['Barracks']);
    learn(player, 'Mysticism', 'Masonry');
    expect(builds(city)).to.include.members([
      'Monument',
      'CityWalls',
      'Pyramids',
      'GreatWall',
    ]);
    // Astronomy ends the use of a Monument.
    learn(player, 'Astronomy');
    expect(builds(city)).not.to.include('Monument');
  });

  it('should be built once in a city', async (): Promise<void> => {
    const played = await play(),
      { builds, found, player } = played,
      city = found(player, 2, 2);

    build(played, city, Barracks);
    expect(builds(city)).not.to.include('Barracks');
    expect(builds(found(player, 5, 2))).to.include('Barracks');
  });

  it('should be a civilization’s own version, where it has one', async (): Promise<void> => {
    const played = await play(),
      { builds, found, learn, player, rival } = played,
      ours = found(player, 2, 2),
      theirs = found(rival, 5, 5);

    learn(player, 'Writing', 'Education');
    learn(rival, 'Writing', 'Education');
    expect(builds(ours)).to.include('Library').and.not.include('Madrassa');
    expect(builds(theirs)).to.include('Madrassa').and.not.include('Library');

    // It does for what needs the usual one.
    expect(builds(theirs)).not.to.include('University');
    build(played, theirs, Madrassa);
    expect(builds(theirs)).to.include('University');
  });

  it('should be by the sea, where it has to be', async (): Promise<void> => {
    const { builds, found, learn, player } = await seaside(),
      inland = found(player, 3, 3),
      coast = found(player, 6, 3);

    learn(player, 'Sailing', 'Compass');
    expect(builds(inland)).not.to.include('Lighthouse');
    expect(builds(coast)).to.include.members(['Lighthouse', 'Harbour']);
  });

  it('should have sea enough by it', async (): Promise<void> => {
    // A pond of one tile.
    const { builds, found, learn, player } = await play(1, (x, y) =>
        x === 4 && y === 3 ? new Coast() : new Grassland()
      ),
      city = found(player, 3, 3);

    learn(player, 'Sailing', 'Compass');
    expect(builds(city)).not.to.include('Lighthouse');
  });

  it('should be by a river, where it has to be', async (): Promise<void> => {
    const { at, builds, found, game, learn, player } = await play();

    game.terrainFeatures.register(new River(at(2, 2).terrain(), ['e']));
    learn(player, 'SteamPower');
    expect(builds(found(player, 2, 2))).to.include('Levee');
    expect(builds(found(player, 5, 4))).not.to.include('Levee');
  });

  it('should leave the Space Elevator to the tropics', async (): Promise<void> => {
    const { builds, found, learn, player } = await play();

    learn(player, 'Robotics', 'Satellites');
    expect(builds(found(player, 2, 3))).to.include('SpaceElevator');
    expect(builds(found(player, 5, 0))).not.to.include('SpaceElevator');
  });

  it('should need others enough first', async (): Promise<void> => {
    const played = await play(),
      { builds, found, learn, player } = played,
      cities = [
        [0, 0],
        [2, 0],
        [4, 0],
        [6, 0],
        [0, 3],
        [2, 3],
        [4, 3],
      ].map(([x, y]) => found(player, x, y));

    learn(player, 'CodeOfLaws');
    cities.slice(1, 5).forEach((city) => build(played, city, Courthouse));
    // Eight cities are wanted too.
    expect(builds(cities[1])).not.to.include('ForbiddenPalace');
    found(player, 6, 3);
    expect(builds(cities[1])).to.include('ForbiddenPalace');
    // ...a Courthouse where it goes...
    expect(builds(cities[5])).not.to.include('ForbiddenPalace');
    // ...and another city than the Palace's.
    build(played, cities[0], Courthouse);
    expect(builds(cities[0])).not.to.include('ForbiddenPalace');
  });
});

describe('wonders', (): void => {
  it('should be built once in the world', async (): Promise<void> => {
    const played = await play(),
      { builds, found, learn, player, rival } = played,
      city = found(player, 2, 2),
      theirs = found(rival, 5, 5);

    learn(player, 'Masonry');
    learn(rival, 'Masonry');
    build(played, theirs, Pyramids);
    expect(builds(city)).not.to.include('Pyramids');
    theirs.destroy();
    expect(builds(city)).not.to.include('Pyramids');
  });

  it('should need a veteran, if they’re of war', async (): Promise<void> => {
    const played = await play(),
      { builds, found, game, learn, place, player } = played,
      city = found(player, 2, 2);

    learn(player, 'Literature');
    build(played, city, Barracks);

    const warrior = place(Warrior, player, 3, 3),
      dependencies = experienceDependencies(game);

    // It begins at level one, and has to have reached the fourth.
    gainExperience(warrior, 10, 'battle', dependencies);
    takeLevel(warrior, dependencies);
    takeLevel(warrior, dependencies);
    expect(builds(city)).not.to.include('HeroicEpic');
    takeLevel(warrior, dependencies);
    expect(builds(city)).to.include('HeroicEpic');
  });

  it('should be one city’s work at a time', async (): Promise<void> => {
    const { builds, found, game, learn, player, rival } = await play(),
      city = found(player, 2, 2),
      second = found(player, 5, 2),
      theirs = found(rival, 5, 5);

    learn(player, 'Masonry');
    learn(rival, 'Masonry');
    game.cityBuilds.getByCity(city).build(Pyramids as any);
    expect(builds(second)).not.to.include('Pyramids');
    expect(builds(city)).to.include('Pyramids');
    expect(builds(theirs)).to.include('Pyramids');
  });

  it('should be one to a civilization, and two to a city, of its own', async (): Promise<void> => {
    const played = await seaside(),
      { builds, found, learn, player, rival } = played,
      city = found(player, 6, 2),
      second = found(player, 6, 4),
      theirs = found(rival, 6, 0);

    learn(player, 'Sailing');
    learn(rival, 'Sailing');
    expect(builds(city)).to.include('MoaiStatues');
    build(played, second, MoaiStatues);
    expect(builds(city)).not.to.include('MoaiStatues');
    expect(builds(theirs)).to.include('MoaiStatues');

    build(played, theirs, NationalEpic);
    expect(builds(theirs)).to.include('MoaiStatues');
    build(played, theirs, ForbiddenPalace);
    expect(builds(theirs)).not.to.include('MoaiStatues');
  });
});

describe('capitals', (): void => {
  it('should be a civilization’s first city', async (): Promise<void> => {
    const played = await play(),
      { barbarians, found, player } = played;

    expect(has(played, found(player, 2, 2))).to.eql(['Palace']);
    expect(has(played, found(player, 5, 2))).to.eql([]);
    expect(has(played, found(barbarians, 5, 5))).to.eql([]);
  });

  it('should move with a new Palace, which four cities are wanted for', async (): Promise<void> => {
    const played = await play(),
      { builds, found, player } = played,
      city = found(player, 0, 0),
      second = found(player, 2, 0);

    found(player, 4, 0);
    expect(builds(second)).not.to.include('Palace');
    found(player, 6, 0);
    expect(builds(second)).to.include('Palace');
    expect(builds(city)).not.to.include('Palace');
    build(played, second, Palace);
    expect(has(played, city)).to.eql([]);
    expect(has(played, second)).to.eql(['Palace']);
  });

  it('should be moved at once when it’s lost', async (): Promise<void> => {
    const played = await play(),
      { found, player, rival } = played,
      city = found(player, 2, 2),
      second = found(player, 5, 2),
      theirs = found(rival, 5, 5);

    city.capture(rival);
    expect(has(played, second)).to.eql(['Palace']);
    expect(has(played, city)).to.eql([]);
    expect(has(played, theirs)).to.eql(['Palace']);

    second.destroy();
    expect(
      played.game.cityImprovements
        .getByType(Palace)
        .filter((palace) => palace.city().player() === player).length
    ).to.equal(0);
    // And the next city founded has it.
    expect(has(played, found(player, 0, 0))).to.eql(['Palace']);
  });
});

describe('a captured city', (): void => {
  const taken = async (rolled: number) => {
    const played = await play(),
      { found, game, player, rival } = played;

    found(rival, 5, 5);

    const city = found(player, 2, 2);

    build(
      played,
      city,
      Barracks,
      CityWalls,
      Granary,
      Library,
      NationalEpic,
      Pyramids,
      Theatre,
      University
    );
    (game as any).rng = Object.assign(() => rolled, game.rng);
    city.capture(rival);

    return { city, played };
  };

  it('should keep what it can, but never what was for culture', async (): Promise<void> => {
    const { city, played } = await taken(0);

    // Its Walls and its Barracks are its defenders', and go with them.
    expect(has(played, city)).to.eql(['Granary', 'Pyramids']);
  });

  it('should keep its wonders whatever its luck', async (): Promise<void> => {
    const { city, played } = await taken(0.99);

    expect(has(played, city)).to.eql(['Pyramids']);
  });

  it('should have its captor’s versions', async (): Promise<void> => {
    const played = await play(),
      { found, player, rival } = played,
      city = found(rival, 2, 2);

    found(player, 5, 5);
    found(rival, 0, 0);
    build(played, city, Madrassa);
    city.capture(player);
    expect(has(played, city)).to.eql([]);
    build(played, city, Library, Granary);
    // Won back, it loses nothing but what its captor had made theirs.
    city.capture(rival);
    expect(has(played, city)).to.eql(['Granary']);
  });
});

describe('what a building costs', (): void => {
  const costTo = (
    { game }: Played,
    city: City,
    Type: typeof CityImprovement
  ): number => new BuildItem(Type as any, city, game.rules).cost().value();

  it('should be as the table has it', async (): Promise<void> => {
    const played = await play(),
      { found, player } = played,
      city = found(player, 2, 2);

    expect(costTo(played, city, Library)).to.equal(90);
    expect(buildItems.every((Type) => costTo(played, city, Type) > 0)).to.equal(
      true
    );
  });

  it('should be less for the computer at a harder level, and less again by era', async (): Promise<void> => {
    const played = await play(),
      { barbarians, found, game, learn, player, rival } = played,
      city = found(player, 2, 2),
      theirs = found(rival, 5, 5),
      wild = found(barbarians, 5, 0);

    game.clients.register(new Client(player));
    game.clients.register(new AIClient(rival));
    game.difficulty.set(Deity);
    expect(costTo(played, city, Library)).to.equal(90);
    expect(costTo(played, wild, Library)).to.equal(90);
    expect(costTo(played, theirs, Library)).to.equal(54);
    // Its second era, at 5% an era.
    learn(rival, 'Alphabet', 'Currency');
    expect(costTo(played, theirs, Library)).to.equal(51);
    game.difficulty.set(Settler);
    expect(costTo(played, theirs, Library)).to.equal(144);
  });
});
