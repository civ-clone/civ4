import {
  Barracks,
  CityWalls,
  Courthouse,
  ForbiddenPalace,
  Forum,
  Granary,
  HeroicEpic,
  Madrassa,
  Library,
  Marketplace,
  MoaiStatues,
  NationalEpic,
  Palace,
  Pyramids,
  Theatre,
  University,
  WestPoint,
} from '../buildings/Buildings';
import { Coast, Grassland, Ocean } from '../world/Terrains';
import { buildingTable, knownBuilding } from '../buildings/buildingTable';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import Civilization from '@civ-clone/core-civilization/Civilization';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Client from '@civ-clone/core-client/Client';
import { Deity, Settler } from '../difficulty/Difficulties';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { River } from '../world/TerrainFeatures';
import { Warrior } from '../unit/Units';
import { buildItems } from '../buildings/registerAvailableBuildItems';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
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
  // One that's of any size is taken, and not razed.
  grow = ({ game }: Played, city: City, times = 1): void => {
    for (let time = 0; time < times; time++) {
      game.cityGrowth.getByCity(city).grow();
    }
  },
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

    expect(builds(city)).to.eql(['Barracks', 'Settlers', 'Workers', 'Warrior']);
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

  it('should not be what nothing can come before yet', (): void => {
    const names = buildItems.map(({ name }) => name);

    expect(names).not.to.include.any.members([
      'ApostolicPalace',
      'BombShelters',
    ]);
    expect(names).to.include('Bunker');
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
    // To have had one is enough.
    warrior.destroy();
    expect(builds(city)).to.include('HeroicEpic');
  });

  it('should need civilizations enough, if they’re for all of them', async (): Promise<void> => {
    const { builds, found, game, learn, player, rival } = await play(),
      city = found(player, 2, 2),
      third = new Player(game.rules),
      start = (): void => {
        game.rules.process(TurnStart, player);
      };

    learn(player, 'MassMedia');
    start();
    expect(builds(city)).not.to.include('UnitedNations');
    third.setCivilization(new (class Third extends Civilization {})());
    game.players.register(third);
    expect(builds(city)).to.include('UnitedNations');
    start();
    game.players.unregister(third, rival);
    expect(builds(city)).to.include('UnitedNations');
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

  it('should go to the best city left, and be told of in order', async (): Promise<void> => {
    const played = await play(),
      { found, game, player, rival } = played,
      city = found(player, 2, 2),
      heard: (string | undefined)[][] = [];

    found(player, 0, 0);

    const best = found(player, 5, 2);

    found(player, 0, 4);
    game.engine.on(
      'palace:changed',
      (of: Player, from: City | null, to: City | null) =>
        of === player && heard.push([from?.name(), to?.name()])
    );
    grow(played, city);
    grow(played, best, 2);
    city.capture(rival);
    expect(has(played, best)).to.eql(['Palace']);
    expect(heard).to.eql([
      ['2-2', undefined],
      [undefined, '5-2'],
    ]);
    // It's all its captor has.
    expect(has(played, city)).to.eql(['Palace']);
  });

  it('should be nothing to barbarians', async (): Promise<void> => {
    const played = await play(),
      { barbarians, found, player } = played,
      city = found(player, 2, 2);

    grow(played, city);
    city.capture(barbarians);
    expect(has(played, city)).to.eql([]);
  });

  it('should be moved at once when it’s lost', async (): Promise<void> => {
    const played = await play(),
      { found, player, rival } = played,
      city = found(player, 2, 2),
      second = found(player, 5, 2),
      theirs = found(rival, 5, 5);

    grow(played, city);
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
    grow(played, city);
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
    grow(played, city, 2);
    build(played, city, Madrassa);
    city.capture(player);
    expect(has(played, city)).to.eql([]);
    build(played, city, Library, Granary);
    // Won back, it loses nothing but what its captor had made theirs.
    city.capture(rival);
    expect(has(played, city)).to.eql(['Granary']);

    const market = found(rival, 5, 0);

    grow(played, market);
    build(played, market, Marketplace);
    (played.game as any).rng = Object.assign(() => 0, played.game.rng);
    market.capture(player);
    expect(has(played, market)).to.eql(['Forum']);
  });

  it('should keep its national wonders only if it’s won back', async (): Promise<void> => {
    const played = await play(),
      { found, game, player, rival } = played,
      city = found(player, 2, 2);

    found(player, 5, 2);
    found(rival, 5, 5);
    grow(played, city, 2);
    (game as any).rng = Object.assign(() => 0, game.rng);
    // It's theirs by its culture, whoever holds it.
    game.extension(cultureStores).forCity(city).add(50);
    city.capture(rival);
    build(played, city, HeroicEpic, WestPoint);
    (game as any).rng = Object.assign(() => 0.99, game.rng);
    build(played, found(player, 0, 0), WestPoint);
    city.capture(player);
    // There's one already of the other.
    expect(has(played, city)).to.eql(['HeroicEpic']);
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
