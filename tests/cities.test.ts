import '../index';
import {
  Barracks,
  CityWalls,
  Colossus,
  Factory,
  Forge,
  Granary,
  GreatLibrary,
  Levee,
  Library,
  Lighthouse,
} from '../buildings/Buildings';
import {
  Coast,
  Desert,
  Grassland,
  Mountains,
  Ocean,
  Plains,
} from '../world/Terrains';
import {
  Culture,
  Espionage,
  Food,
  Gold,
  Production,
  Research,
  Trade,
} from '../city/Yields';
import {
  Tax,
  Espionage as EspionageRate,
  Research as ResearchRate,
  Culture as CultureRate,
} from '../trade-rate/TradeRates';
import { Game, defaultGame } from '@civ-clone/core-game';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { Stonehenge } from '../buildings/Wonders';
import { Citizen, Scientist } from '../city/Specialists';
import { Farm, Railroad, Road } from '../improvements/TileImprovements';
import { Forest, Jungle, River } from '../world/TerrainFeatures';
import { Settlers, Warrior } from '../unit/Units';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import FeatureCleared from '../improvements/Rules/FeatureCleared';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import SpecialistLimit from '@civ-clone/base-city-lifecycle/Rules/SpecialistLimit';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { cityWorks } from '../city/CityWorks';
import { expect } from 'chai';
import { play as playCities, withRules } from './lib/play';
import { productionFrom } from '../city/Rules/Tile/feature-cleared';
import { TileOwner, tileOwners } from '@civ-clone/core-territory/TileOwner';

const play = async (...args: Parameters<typeof playCities>) => {
  const played = await playCities(...args),
    { at, game } = played;

  return {
    ...played,
    build: (city: City, ...types: (typeof CityImprovement)[]): void =>
      types.forEach((Type) => void new Type(city, game.rules)),
    begin: (city: City, Item: unknown): void =>
      game.cityBuilds.getByCity(city).build(Item as any),
    progress: (city: City): number =>
      game.cityBuilds.getByCity(city).progress().value(),
    spare: (city: City): number =>
      game.extension(cityWorks).getByCity(city)?.spare() ?? 0,
    give: (city: City, production: number): void =>
      game.extension(cityWorks).forCity(city).addSpare(production),
    size: (city: City): number => game.cityGrowth.getByCity(city).size(),
    stored: (city: City): number =>
      game.cityGrowth.getByCity(city).progress().value(),
    store: (city: City, food: number): void =>
      game.cityGrowth.getByCity(city).progress().set(food),
    /** `percent` of commerce to research, and the rest in gold. */
    rate: (player: Player, percent: number): void =>
      game.playerTradeRates.getByPlayer(player).setAll([
        [ResearchRate, percent],
        [Tax, 100 - percent],
      ]),
    mayFound: (player: Player, x: number, y: number): boolean =>
      game.rules
        .process(CanFoundCity, at(x, y), player)
        .every((allowed) => allowed),
    mayWork: (city: City, tile: Tile): boolean =>
      game.rules.process(CanBeWorked, tile, city).every((allowed) => allowed),
  };
};

describe('a city', (): void => {
  it('should make what its tiles and its buildings do, its commerce shared out', async (): Promise<void> => {
    const { build, found, game, learn, makes, player, rate } = await play(),
      city = found(player, 2, 2);

    // Its own tile makes as much as it ever could of each, and its Palace eight of the commerce, and a
    //  little culture.
    expect(
      [Food, Production, Trade].map((YieldType) => makes(city, YieldType))
    ).to.eql([2, 1, 9]);
    expect(
      [Research, Gold, Culture, Espionage].map((YieldType) =>
        makes(city, YieldType)
      )
    ).to.eql([9, 0, 2, 4]);

    rate(player, 50);
    expect([makes(city, Research), makes(city, Gold)]).to.eql([4.5, 4.5]);
    rate(player, 30);
    expect([makes(city, Research), makes(city, Gold)]).to.eql([2.7, 6.3]);

    // A quarter more, to a hundredth.
    build(city, Library);
    expect([makes(city, Research), makes(city, Gold)]).to.eql([3.37, 6.3]);
    learn(player, 'Drama');
    expect(game.playerTradeRates.getByPlayer(player).total()).to.equal(100);
  });

  it('should add percentages up, and lose what’s over once', async (): Promise<void> => {
    const { build, found, give, makes, player } = await play(),
      city = found(player, 2, 2);

    give(city, 14);
    expect(makes(city, Production)).to.equal(15);
    build(city, Forge);
    expect(makes(city, Production)).to.equal(18);
    build(city, Factory);
    expect(makes(city, Production)).to.equal(22);
  });

  it('should be worked by as many specialists as there’s work for', async (): Promise<void> => {
    const { build, found, game, makes, player } = await play(),
      city = found(player, 2, 2),
      room = (Type: typeof Citizen): number =>
        Math.min(...game.rules.process(SpecialistLimit, city, Type));

    expect(game.availableSpecialists.entries()[0]).to.equal(Citizen);
    expect([room(Citizen), room(Scientist)]).to.eql([Infinity, 0]);
    build(city, Library);
    expect(room(Scientist)).to.equal(2);
    game.specialists.register(new Scientist(city));
    // Three, and a quarter more.
    expect(makes(city, Research)).to.equal(15);
  });
});

describe('a saved game', (): void => {
  it('should keep what its cities have begun, and have over', async (): Promise<void> => {
    const { begin, found, game, give, player, turn } = await play(),
      city = found(player, 2, 2),
      known = (each: Game): Game => {
        (Object.keys(DISPOSITIONS) as (keyof typeof DISPOSITIONS)[])
          .filter((name) => DISPOSITIONS[name] === 'classes')
          .forEach((name) => {
            const registry = (each as any)[name],
              all = (defaultGame as any)[name]?.entries() ?? [];

            registry?.register?.(
              ...all.filter((entry: unknown) => !registry.includes(entry))
            );
          });
        // It does this for itself in the game that's played.
        each.classes.register(Gold, TileOwner);
        registerClasses(each);

        return each;
      },
      loaded = withRules(new Game());

    begin(city, Barracks);
    give(city, 9);
    turn(city);
    begin(city, Warrior);
    give(city, 7);

    [game, loaded].forEach((each) =>
      each.engine.registerPlugins({ '@civ-clone/civ4': '0.1.0' } as any)
    );

    const saved = JSON.parse(JSON.stringify(save(known(game))));

    loaded.civilizations.register(
      ...game.players.map(
        (each: Player) => each.civilization().constructor as any
      )
    );
    hydrate(saved, known(loaded));

    const [works] = loaded.extension(cityWorks).entries();

    expect([works.spare(), works.begun(Barracks as any)]).to.eql([7, 10]);
  });
});

describe('the sea', (): void => {
  const coast = () =>
    play(1, (x) =>
      x === 8 ? new Ocean() : x === 7 ? new Coast() : new Grassland()
    );

  it('should be fished only by those who know how, and better with a Lighthouse', async (): Promise<void> => {
    const { at, build, found, learn, mayWork, player } = await coast(),
      city = found(player, 6, 2),
      food = (): number =>
        city
          .tileYields(at(7, 2))
          .filter((made) => made instanceof Food)
          .reduce((total, made) => total + made.value(), 0);

    expect(mayWork(city, at(7, 2))).to.equal(false);
    learn(player, 'Fishing');
    expect(mayWork(city, at(7, 2))).to.equal(true);
    expect(food()).to.equal(1);
    build(city, Lighthouse);
    expect(food()).to.equal(2);
  });
});

describe('what buildings add to tiles', (): void => {
  const of = (
    city: City,
    tile: Tile,
    YieldType: typeof Food | typeof Production | typeof Trade
  ): number =>
    city
      .tileYields(tile)
      .filter((made) => made instanceof YieldType)
      .reduce((total, made) => total + made.value(), 0);

  it('should be to those by a river, and to the sea for all of a wonder’s player', async (): Promise<void> => {
    const { at, build, found, game, player, rival } = await play(),
      city = found(player, 6, 2),
      second = found(player, 6, 5),
      theirs = found(rival, 6, 0);

    game.terrainFeatures.register(new River(at(5, 2).terrain()));
    build(city, Levee);
    expect(of(city, at(5, 2), Production)).to.equal(1);
    expect(of(city, at(5, 3), Production)).to.equal(0);
    expect(of(second, at(5, 2), Production)).to.equal(0);

    const before = [city, second, theirs].map((each) =>
      of(each, at(8, 2), Trade)
    );

    build(second, Colossus);
    expect(
      [city, second, theirs].map(
        (each, index) => of(each, at(8, 2), Trade) - before[index]
      )
    ).to.eql([1, 1, 0]);
  });

  it('should have specialists of a wonder’s own, who are none of its people', async (): Promise<void> => {
    const { build, found, makes, player } = await play(),
      city = found(player, 2, 2),
      before = makes(city, Research);

    build(city, GreatLibrary);
    // Two Scientists, at three each.
    expect(makes(city, Research)).to.equal(before + 6);
  });
});

describe('a tile lost', (): void => {
  it('should be left at the start of the next turn', async (): Promise<void> => {
    // The best of its land is to the east.
    const { at, found, game, player, rival } = await play(1, (x) =>
        x === 3 ? new Grassland() : new Plains()
      ),
      city = found(player, 2, 2),
      theirs = found(rival, 4, 2),
      worked = () =>
        game.workedTiles
          .getByCity(city)
          .map((each) => each.tile())
          .filter((tile) => tile !== city.tile()),
      [lost] = worked();

    expect(lost.x()).to.equal(3);
    [1, 2, 3].forEach((y) =>
      game.extension(cultureOnTiles).add(at(3, y), rival, 1000)
    );
    game.rules.process(TurnStart, player);
    expect(game.extension(tileOwners).cityOf(lost) === theirs).to.equal(true);
    expect([worked().length, worked().includes(lost)]).to.eql([1, false]);
    expect(at(2, 2) === city.tile()).to.equal(true);
  });

  it('should make nothing of a Peak, by a Levee or not', async (): Promise<void> => {
    const { at, build, found, game, mayWork, player } = await play(1, (x) =>
        x === 3 ? new Mountains() : new Grassland()
      ),
      city = found(player, 2, 2);

    game.terrainFeatures.register(new River(at(3, 2).terrain(), ['e']));
    build(city, Levee);
    expect(mayWork(city, at(3, 2))).to.equal(false);
  });
});

describe('a tile', (): void => {
  it('should be worked only if it’s of use, and nobody else’s', async (): Promise<void> => {
    const { at, found, game, mayWork, place, player, rival } = await play(
        1,
        (x, y) => (x === 3 && y === 2 ? new Mountains() : new Grassland())
      ),
      city = found(player, 2, 2),
      theirs = found(rival, 6, 2);

    expect(mayWork(city, at(3, 2))).to.equal(false);
    expect(mayWork(city, at(3, 3))).to.equal(true);
    game.extension(tileOwners).release(at(3, 3));
    game.extension(tileOwners).claim(at(3, 3), theirs);
    expect(mayWork(city, at(3, 3))).to.equal(false);

    // An enemy who could fight is in the way, and not one at peace with us.
    place(Warrior, rival, 2, 3);
    place(Settlers, rival, 1, 3);
    expect(mayWork(city, at(2, 3))).to.equal(false);
    expect(mayWork(city, at(1, 3))).to.equal(true);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(mayWork(city, at(2, 3))).to.equal(true);
  });
});

describe('growth', (): void => {
  it('should take more each time, and keep what’s over', async (): Promise<void> => {
    const { found, game, player, size, store, stored, turn } = await play(),
      city = found(player, 2, 2);

    expect(game.cityGrowth.getByCity(city).cost().value()).to.equal(22);
    store(city, 21);
    turn(city);
    expect([size(city), stored(city)]).to.eql([2, 1]);
    expect(game.cityGrowth.getByCity(city).cost().value()).to.equal(24);
  });

  it('should keep half of it with a Granary', async (): Promise<void> => {
    const { build, found, player, size, store, stored, turn } = await play(),
      city = found(player, 2, 2);

    build(city, Granary);
    store(city, 21);
    turn(city);
    expect([size(city), stored(city)]).to.eql([2, 12]);
  });

  it('should stop for Settlers, who have what’s left of the food', async (): Promise<void> => {
    const { begin, found, makes, player, progress, store, stored, turn } =
        await play(),
      city = found(player, 2, 2),
      before = makes(city, Food) + makes(city, Production);

    store(city, 21);
    begin(city, Settlers);
    expect([makes(city, Food), makes(city, Production)]).to.eql([0, before]);
    turn(city);
    expect([progress(city), stored(city)]).to.eql([before, 21]);
  });

  it('should starve a citizen once there’s nothing left', async (): Promise<void> => {
    const { found, game, player, size, store, stored, turn } = await play(
        1,
        (x, y) => (x === 2 && y === 2 ? new Grassland() : new Desert())
      ),
      city = found(player, 2, 2);

    game.cityGrowth.getByCity(city).grow();
    store(city, 1);
    turn(city);
    expect([size(city), stored(city)]).to.eql([1, 0]);
  });
});

describe('what’s being built', (): void => {
  it('should leave what’s over for the next thing', async (): Promise<void> => {
    const { begin, build, found, give, player, progress, spare, turn } =
        await play(),
      city = found(player, 2, 2);

    build(city, Forge);
    begin(city, Warrior);
    // With one of its own, and a quarter more.
    give(city, 15);
    turn(city);
    // Five over, which were four before the Forge had them.
    expect(spare(city)).to.equal(4);
    expect(progress(city)).to.equal(0);
  });

  it('should leave no more than it cost', async (): Promise<void> => {
    const { begin, found, give, player, spare, turn } = await play(),
      city = found(player, 2, 2);

    begin(city, Warrior);
    give(city, 200);
    turn(city);
    expect(spare(city)).to.equal(15);
  });

  it('should be taken up again where it was left', async (): Promise<void> => {
    const { begin, found, game, give, learn, player, progress, turn } =
        await play(),
      city = found(player, 2, 2);

    learn(player, 'Masonry');
    begin(city, Barracks);
    give(city, 9);
    turn(city);
    expect(progress(city)).to.equal(10);
    begin(city, CityWalls);
    expect(progress(city)).to.equal(0);
    give(city, 4);
    turn(city);
    expect(progress(city)).to.equal(5);
    begin(city, Barracks);
    expect(progress(city)).to.equal(10);
    expect(
      game.cityBuilds.getByCity(city).progressAfter(CityWalls as any)
    ).to.equal(5);
  });

  it('should go with the city', async (): Promise<void> => {
    const { found, game, give, player, rival } = await play(),
      city = found(player, 2, 2),
      second = found(player, 5, 2);

    [city, second].forEach((each) => give(each, 9));
    game.cityGrowth.getByCity(city).grow();
    city.capture(rival);
    second.destroy();
    expect(game.extension(cityWorks).entries()).lengthOf(0);
  });
});

describe('what’s lost', (): void => {
  it('should be what a city makes with nothing to build', async (): Promise<void> => {
    const { found, give, player, spare, turn } = await play(),
      city = found(player, 2, 2);

    give(city, 3);
    [1, 2, 3].forEach(() => turn(city));
    expect(spare(city)).to.equal(3);
  });

  it('should be what went into a wonder that somebody else has built, whatever’s next', async (): Promise<void> => {
    const {
        begin,
        build,
        found,
        game,
        give,
        learn,
        player,
        progress,
        rival,
        turn,
      } = await play(),
      city = found(player, 2, 2),
      theirs = found(rival, 6, 2);

    learn(player, 'Mysticism');
    begin(city, Stonehenge);
    give(city, 49);
    turn(city);
    expect(progress(city)).to.equal(50);

    const cityBuild = game.cityBuilds.getByCity(city);

    cityBuild.setAuto(true);
    cityBuild.enqueue(Barracks as any);
    build(theirs, Stonehenge);
    cityBuild.revalidate();
    expect(
      (cityBuild.building()?.item() as unknown as { name: string }).name
    ).to.equal('Barracks');
    expect(progress(city)).to.equal(0);
  });

  it('should not be what a city makes the turn after it’s beaten to something', async (): Promise<void> => {
    const { begin, build, found, game, learn, player, rival, spare, turn } =
        await play(),
      city = found(player, 2, 2),
      theirs = found(rival, 6, 2);

    learn(player, 'Mysticism');
    begin(city, Stonehenge);
    build(theirs, Stonehenge);
    game.cityBuilds.getByCity(city).revalidate();
    turn(city);
    expect(spare(city)).to.equal(1);
    turn(city);
    expect(spare(city)).to.equal(1);
  });

  it('should be what was put aside of a wonder, once another city has it', async (): Promise<void> => {
    const { begin, found, game, give, learn, player, progress, turn } =
        await play(),
      city = found(player, 2, 2),
      other = found(player, 5, 2);

    learn(player, 'Mysticism');
    begin(city, Stonehenge);
    give(city, 20);
    turn(city);
    begin(city, Barracks);
    begin(other, Stonehenge);
    give(other, 1000);
    turn(other);
    expect(progress(other)).to.equal(0);
    expect(
      game
        .extension(cityWorks)
        .getByCity(city)!
        .begun(Stonehenge as any)
    ).to.equal(0);
  });
});

describe('where a city goes', (): void => {
  it('should be land of use, nobody’s, and not by another city', async (): Promise<void> => {
    const { at, found, game, mayFound, player, rival } = await play(
      1,
      // A strait down the middle.
      (x) =>
        x === 8 || x === 4
          ? new Ocean()
          : x === 0
          ? new Mountains()
          : new Grassland()
    );

    expect(mayFound(player, 0, 3)).to.equal(false);
    expect(mayFound(player, 4, 3)).to.equal(false);
    expect(mayFound(player, 3, 3)).to.equal(true);

    const theirs = found(rival, 3, 0);

    expect(mayFound(player, 3, 2)).to.equal(false);
    expect(mayFound(player, 3, 3)).to.equal(true);
    expect(mayFound(player, 1, 1)).to.equal(false);
    // It's another shore.
    expect(mayFound(player, 5, 0)).to.equal(true);
    game.extension(tileOwners).claim(at(3, 3), theirs);
    expect(mayFound(player, 3, 3)).to.equal(false);
    expect(mayFound(rival, 3, 3)).to.equal(true);

    // And where there's only what's left of a city, anybody may.
    const beside = (): boolean => mayFound(rival, 5, 1);

    expect(beside()).to.equal(true);

    const gone = found(rival, 5, 0);

    expect(beside()).to.equal(false);
    gone.destroy();
    expect(beside()).to.equal(true);
  });

  it('should be cleared, for nothing, and have a road', async (): Promise<void> => {
    const { at, found, game, learn, player, spare } = await play(),
      there = (x: number, y: number): string[] =>
        game.tileImprovements
          .getByTile(at(x, y))
          .map(({ constructor }) => constructor.name);

    game.terrainFeatures.register(new Forest(at(2, 2).terrain()));
    new Farm(at(5, 2), game.rules);
    new Road(at(5, 2), game.rules);

    const city = found(player, 2, 2);

    expect(game.terrainFeatures.getByTerrain(at(2, 2).terrain())).lengthOf(0);
    expect(spare(city)).to.equal(0);
    expect(there(2, 2)).to.eql(['Road']);
    found(player, 5, 2);
    expect(there(5, 2)).to.eql(['Road']);
    learn(player, 'Railroad');
    found(player, 2, 5);
    expect(there(2, 5)).to.include('Railroad');
    expect(Railroad.name).to.equal('Railroad');
  });
});

describe('cleared woods', (): void => {
  it('should be worth less the further off they are, and nothing to others', async (): Promise<void> => {
    expect(
      [1, 2, 3, 4].map((far) => productionFrom('Forest', far, true))
    ).to.eql([20, 20, 16, 13]);
    expect(productionFrom('Forest', 1, false)).to.equal(13);
    expect(productionFrom('Jungle', 1, true)).to.equal(0);
    expect(productionFrom('Forest', 20, true)).to.equal(0);
  });

  it('should go to the nearest city of whoever cleared them', async (): Promise<void> => {
    const { at, found, game, player, rival, spare } = await play(),
      near = found(player, 2, 2),
      far = found(player, 6, 5),
      theirs = found(rival, 2, 6);

    game.terrainFeatures.register(
      new Forest(at(2, 4).terrain()),
      new Jungle(at(3, 4).terrain())
    );
    game.extension(tileOwners).claim(at(2, 4), near);
    game.rules.process(FeatureCleared, at(2, 4), 'Forest', player);
    expect([near, far, theirs].map(spare)).to.eql([20, 0, 0]);
  });
});

describe('a civilization', (): void => {
  it('should have its cities’ gold and research together, once a turn', async (): Promise<void> => {
    const { found, game, makes, player, rate } = await play(),
      cities = [found(player, 2, 2), found(player, 5, 2)],
      total = (YieldType: typeof Gold | typeof Research): number =>
        cities.reduce((sum, city) => sum + makes(city, YieldType), 0),
      treasury = game.playerTreasuries.getByPlayer(player)[0];

    rate(player, 50);

    const gold = total(Gold),
      research = total(Research);

    // Half a one from each, which make a whole one.
    expect([gold, research]).to.eql([5, 5]);
    treasury.set(100);
    game.rules.process(TurnStart, player);
    // And five go on the cities.
    expect(treasury.value()).to.equal(100);
    // And one of its own.
    expect(game.playerResearch.getByPlayer(player).progress().value()).to.equal(
      6
    );
  });

  it('should spend on culture and on spies once it can', async (): Promise<void> => {
    const { found, game, learn, player, rival } = await play(),
      rates = game.playerTradeRates.getByPlayer(player);

    found(player, 2, 2);
    expect(
      [CultureRate, EspionageRate].map((rate) => rates.maxRate(rate))
    ).to.eql([0, 0]);
    learn(player, 'Drama');
    game.interactions.register(new Contact(player, rival, game.rules));
    expect(
      [CultureRate, EspionageRate].map((rate) => rates.maxRate(rate))
    ).to.eql([1, 1]);
  });
});
