import { Citizen } from '../city/Specialists';
import { CityWalls, Library, Monument } from '../buildings/Buildings';
import { Culture, Food, Gold } from '../city/Yields';
import { Game, defaultGame } from '@civ-clone/core-game';
import { Grassland, Ocean } from '../world/Terrains';
import { Peace, War } from '@civ-clone/library-diplomacy/Declarations';
import { Road } from '../improvements/TileImprovements';
import { Tank, Warrior, Workers } from '../unit/Units';
import { cultureLevels } from '../tables/cultureLevels';
import {
  cultureOf,
  levelOf,
  mostCulturedIn,
  shareOf,
  unrestIn,
} from '../culture/lib/cityCulture';
import { drawBorders, mostPeopleIn } from '../culture/lib/borders';
import { holdOn, mayRevolt, pullOf } from '../culture/lib/revolt';
import { play as playCulture, withRules } from './lib/play';
import BuiltBy from '../culture/BuiltBy';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CultureProcess } from '../processes/Processes';
import { DISPOSITIONS } from '@civ-clone/core-save-game/registries';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { builtBys } from '../culture/BuiltBy';
import { cityDefence } from '../culture/lib/defence';
import { cityTempers } from '../culture/CityTemper';
import { cultureAnger } from '../culture/lib/anger';
import { cultureInCities } from '../culture/CultureInCity';
import { cultureOnTiles } from '../culture/CultureOnTile';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { expect } from 'chai';
import { growths } from '../improvements/Growth';
import {
  TileOwner,
  heldBy,
  holderOf,
} from '@civ-clone/core-territory/TileOwner';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { Versailles } from '../buildings/Wonders';
import { settle } from '../happiness/lib/settle';
import { yearOf } from '../game-year/Rules/Turn/year';

const play = async (
  seed = 1,
  terrain: Parameters<typeof playCulture>[1] = () => new Grassland()
) => {
  const played = await playCulture(seed, terrain),
    { at, game } = played;

  return {
    ...played,
    build: (city: City, ...buildings: unknown[]): void =>
      buildings.forEach((Building) => {
        new (Building as typeof CityImprovement)(city, game.rules);
      }),
    gather: (city: City, culture: number): void =>
      game.extension(cultureStores).forCity(city).add(culture),
    grow: (city: City, size: number): void => {
      const growth = game.cityGrowth.getByCity(city);

      while (growth.size() < size) {
        growth.grow();
      }
    },
    holds: (player: Player): string[] =>
      game.playerWorlds
        .entries()[0]
        .entries()
        .map((each: any) => each.tile?.() ?? each)
        .filter((tile: any) => holderOf(tile) === player)
        .map((tile: any) => `${tile.x()},${tile.y()}`)
        .sort(),
    feel: (player: Player, culture: number, ...tiles: [number, number][]) =>
      tiles.forEach(([x, y]) =>
        game.extension(cultureOnTiles).add(at(x, y), player, culture)
      ),
    felt: (player: Player, x: number, y: number): number =>
      game.extension(cultureOnTiles).valueOf(at(x, y), player),
    nextTurn: (...players: Player[]): void => {
      game.turn.increment();
      players.forEach((player) => game.rules.process(TurnStart, player));
    },
    /** Every roll of the dice comes out the same. */
    roll: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
  };
};

describe('a city’s culture', (): void => {
  it('should be what it makes each turn, and take it further the more there is', async (): Promise<void> => {
    const { found, game, gather, player, turn } = await play(),
      city = found(player, 2, 2),
      level = (): string => cultureLevels[levelOf(city, game)].key;

    expect(level()).to.equal('Poor');
    turn(city);
    // Its Palace's.
    expect(cultureOf(city, game)).to.equal(2);
    gather(city, 7);
    expect(level()).to.equal('Poor');
    gather(city, 1);
    expect(level()).to.equal('Fledgling');
    gather(city, 90);
    expect(level()).to.equal('Developing');
    gather(city, 49900);
    expect(level()).to.equal('Legendary');
  });

  it('should be felt about it, the more the nearer', async (): Promise<void> => {
    const { felt, found, gather, player, turn } = await play(),
      city = found(player, 2, 3);

    expect([felt(player, 2, 3), felt(player, 3, 3)]).to.eql([2, 1]);
    gather(city, 8);
    turn(city);
    // It makes two, and there's one more for everybody: and twenty for each tile nearer than it reaches.
    expect([
      felt(player, 2, 3),
      felt(player, 3, 3),
      felt(player, 4, 3),
      felt(player, 5, 3),
    ]).to.eql([2 + 23, 1 + 23, 3, 0]);
  });

  it('should not be felt far out at sea', async (): Promise<void> => {
    const { felt, found, gather, player, turn } = await play(1, (x) =>
        x > 2 ? new Ocean() : new Grassland()
      ),
      city = found(player, 1, 3);

    gather(city, 500);
    turn(city);
    expect([4, 5].map((x) => felt(player, x, 3) > 0)).to.eql([true, false]);
  });

  it('should end its making of nothing else once its borders grow', async (): Promise<void> => {
    const { found, game, gather, learn, player, turn } = await play(),
      city = found(player, 2, 2),
      build = game.cityBuilds.getByCity(city);

    learn(player, 'Music', 'BronzeWorking');
    build.build(CultureProcess as any);
    turn(city);
    expect((build.building()!.item() as any).name).to.equal('CultureProcess');
    gather(city, 10 - cultureOf(city, game));
    game.turn.increment();
    turn(city);
    // It had come to that before.
    expect((build.building()!.item() as any).name).to.equal('CultureProcess');
    gather(city, 99 - cultureOf(city, game));
    game.turn.increment();
    turn(city);
    expect(build.building()).to.equal(null);
  });
});

describe('borders', (): void => {
  it('should be drawn as a city is founded, and grow at its player’s next turn', async (): Promise<void> => {
    const { found, game, gather, holds, nextTurn, player, turn } = await play(),
      city = found(player, 3, 3);

    expect(holds(player)).lengthOf(9);
    expect(heldBy(city)).lengthOf(9);
    expect(game.workedTiles.getByCity(city)).lengthOf(2);
    gather(city, 10);
    turn(city);
    nextTurn(player);
    // Five by five without its corners, of what its culture has been felt on.
    expect(holds(player)).lengthOf(21);
  });

  it('should be whoever’s culture is most felt, of those who reach', async (): Promise<void> => {
    const { at, feel, found, game, player, rival } = await play();

    found(player, 2, 3);
    found(rival, 4, 3);
    // As much as each other's: whoever had it first keeps it.
    expect(holderOf(at(3, 3)) === player).to.equal(true);
    feel(rival, 1, [3, 3]);
    drawBorders(game);
    expect(holderOf(at(3, 3)) === rival).to.equal(true);
    // However much, it's no use where no city of theirs reaches.
    feel(rival, 1000, [1, 3], [2, 3]);
    drawBorders(game);
    expect(holderOf(at(1, 3)) === player).to.equal(true);
    // And a city's own tile is its own.
    feel(player, 1000, [4, 3]);
    drawBorders(game);
    expect(holderOf(at(4, 3)) === rival).to.equal(true);
  });

  it('should take in what they’re on every side of', async (): Promise<void> => {
    const { at, found, game, gather, holds, player, turn } = await play(
        1,
        () => new Grassland()
      ),
      city = found(player, 3, 3);

    gather(city, 10);
    turn(city);
    game.extension(cultureOnTiles).set(at(3, 2), player, 0);
    drawBorders(game);
    expect(holds(player)).to.include('3,2');
  });

  it('should be nobody’s once the city is gone', async (): Promise<void> => {
    const { found, game, holds, player } = await play(),
      city = found(player, 3, 3);

    city.destroy(null);
    expect(holds(player)).to.eql([]);
    expect(game.extension(cultureInCities).getByCity(city)).to.eql([]);
  });

  it('should send off whoever is at peace with us and not let in', async (): Promise<void> => {
    const { at, feel, found, gather, nextTurn, place, player, rival, ...rest } =
        await play(),
      { game } = rest,
      city = found(player, 2, 3),
      visitor = place(Warrior, rival, 4, 3),
      told: unknown[] = [];

    game.interactions.register(new Peace(player, rival, game.rules));
    game.engine.on('units:withdrawn', (...args: unknown[]) => told.push(args));
    gather(city, 10);
    feel(player, 1, [4, 3]);
    nextTurn(player);
    expect(holderOf(at(4, 3)) === player).to.equal(true);
    expect(visitor.tile() === at(4, 3)).to.equal(false);
    expect(holderOf(visitor.tile())).to.equal(null);
    expect(told).lengthOf(1);
  });
});

describe('buildings’ culture', (): void => {
  it('should be whoever’s built them, and twice as much once they’re old', async (): Promise<void> => {
    const { build, found, game, makes, player, rival } = await play(),
      city = found(player, 2, 2),
      before = makes(city, Culture);

    build(city, Monument, Versailles);
    expect(makes(city, Culture)).to.equal(before + 11);

    const [palace] = game.cityImprovements
      .getByCity(city)
      .filter((building) => building instanceof (Versailles as any));

    while (yearOf(game.turn.value()) < yearOf(1) + 1000) {
      game.turn.increment();
    }

    expect(makes(city, Culture)).to.equal(before + 22);
    // Only whoever built a wonder has its culture.
    game.extension(builtBys).record(palace, rival, 0);
    expect(makes(city, Culture)).to.equal(before + 2);
    palace.destroy();
    expect(
      game.extension(builtBys).some((each) => each.building() === palace)
    ).to.equal(false);
  });
});

describe('a city’s own defence', (): void => {
  it('should be its walls or its culture, and nothing while it’s in unrest', async (): Promise<void> => {
    const { build, found, game, gather, player } = await play(),
      city = found(player, 2, 2),
      defence = (walls = true): number => cityDefence(city, walls, game);

    expect(defence()).to.equal(0);
    gather(city, 10);
    expect(defence()).to.equal(20);
    build(city, CityWalls);
    expect([defence(), defence(false)]).to.eql([50, 20]);
    gather(city, 490);
    expect(defence()).to.equal(60);
    game.extension(cityTempers).forCity(city).setUnrest(2);
    expect(defence()).to.equal(0);
  });
});

describe('a city taken', (): void => {
  it('should do nothing it’s told for a while, unless it’s theirs by its culture', async (): Promise<void> => {
    const { found, game, gather, grow, makes, nextTurn, player, rival } =
        await play(),
      city = found(rival, 2, 3);

    found(rival, 6, 3);
    gather(city, 100);
    grow(city, 9);
    city.capture(player);
    expect(cultureOf(city, game)).to.equal(0);
    expect(cultureOf(city, game, rival)).to.equal(100);
    expect(mostCulturedIn(city, game) === rival).to.equal(true);
    // One fewer, and then three and half of eight.
    expect(game.cityGrowth.getByCity(city).size()).to.equal(8);
    expect(unrestIn(city, game)).to.equal(7);
    expect(makes(city, Food)).to.equal(0);
    // Nobody reaches anywhere from it, but it's still theirs.
    expect(heldBy(city)).lengthOf(1);
    nextTurn(player);
    expect(unrestIn(city, game)).to.equal(6);

    city.capture(rival);
    expect([
      unrestIn(city, game),
      game.cityGrowth.getByCity(city).size(),
      cultureOf(city, game),
    ]).to.eql([0, 8, 100]);
    expect(mostPeopleIn(city, game)).to.equal(9);
  });

  it('should be less sorry the more of its culture is theirs', async (): Promise<void> => {
    const { found, game, gather, grow, place, player, rival } = await play(),
      city = found(rival, 2, 3);

    found(rival, 6, 3);
    gather(city, 100);
    grow(city, 9);
    // Nobody's who's gone counts.
    place(Warrior, player, 1, 1);
    game.extension(cultureInCities).forPlayer(city, player).setCulture(99);
    expect(shareOf(city, player, game)).to.equal(49);
    city.capture(player);
    expect(unrestIn(city, game)).to.equal(3);
  });

  it('should give up what was felt of whoever gives it away, and their units go', async (): Promise<void> => {
    const { at, feel, found, game, player, place, rival, felt } = await play(),
      city = found(rival, 2, 3),
      guard = place(Warrior, rival, 2, 3);

    found(rival, 6, 3);
    game.interactions.register(new Peace(player, rival, game.rules));
    feel(rival, 50, [2, 3], [3, 3]);
    city.transfer(player);
    expect([felt(rival, 2, 3), felt(rival, 3, 3)]).to.eql([0, 0]);
    expect(holderOf(at(2, 3)) === player).to.equal(true);
    expect(guard.destroyed()).to.equal(false);
    expect(holderOf(guard.tile()) === player).to.equal(false);
  });

  it('should keep what’s built there if it’s given away, but what’s its player’s own', async (): Promise<void> => {
    const { build, found, game, player, rival } = await play(),
      city = found(rival, 2, 3),
      other = found(rival, 6, 3),
      has = (each: City): string[] =>
        game.cityImprovements
          .getByCity(each)
          .map((building) => building.constructor.name)
          .sort();

    build(city, CityWalls, Library);
    city.transfer(player);
    // It was their capital, and is its new player's only city.
    expect(has(city)).to.eql(['CityWalls', 'Library', 'Palace']);
    expect(has(other)).to.eql(['Palace']);
    // What's for culture doesn't outlast being taken.
    build(other, Library);
    other.capture(player);
    expect(has(other)).not.to.include('Library');
  });

  it('should have land to live off, however it came by its new player', async (): Promise<void> => {
    for (const way of ['capture', 'transfer'] as const) {
      const { found, place, game, grow, holds, player, rival } = await play(),
        city = found(rival, 2, 3);

      found(rival, 6, 3);
      grow(city, 4);
      city[way](player);
      place(Warrior, player, 2, 3);
      settle(city, game);

      if (way === 'capture') {
        expect(unrestIn(city, game)).to.be.greaterThan(0);
        game.extension(cityTempers).forCity(city).setUnrest(1);
        game.rules.process(TurnStart, player);
      }

      expect(unrestIn(city, game)).to.equal(0);
      expect(holds(player).length).to.equal(9);
      expect(city.tilesWorked().entries().length).to.equal(
        game.cityGrowth.getByCity(city).size() + 1
      );
    }
  });

  it('should be back at work on all its land once it’s calm', async (): Promise<void> => {
    const { found, game, grow, nextTurn, place, player } = await play(),
      city = found(player, 2, 3);

    place(Warrior, player, 2, 3);
    grow(city, 4);
    nextTurn(player);
    expect(city.tilesWorked().entries().length).to.equal(5);
    game.extension(cityTempers).forCity(city).setUnrest(2);
    drawBorders(game);
    expect(city.tilesWorked().entries().length).to.equal(1);
    nextTurn(player);
    expect(city.tilesWorked().entries().length).to.equal(1);
    nextTurn(player);
    expect(city.tilesWorked().entries().length).to.equal(5);
  });

  it('should have a city work the land it gets back from a neighbour', async (): Promise<void> => {
    const { at, found, game, grow, player, place, rival, nextTurn } =
        await play(),
      city = found(player, 2, 3),
      theirs = found(rival, 4, 3),
      felt = game.extension(cultureOnTiles),
      around = at(2, 3).getNeighbours(),
      working = (): number => game.workedTiles.getByCity(city).length;

    place(Warrior, player, 2, 3);
    grow(city, 4);
    nextTurn(player);

    const before = working();

    game.extension(cultureStores).forCity(theirs).add(100);
    around.forEach((tile) => felt.add(tile, rival, 50));
    nextTurn(player);
    expect([heldBy(city)!.length, working()]).to.eql([1, 1]);

    around.forEach((tile) => felt.set(tile, rival, 0));
    nextTurn(player);
    expect(heldBy(city)!.length).to.be.greaterThan(1);
    expect(working()).to.equal(before);
  });

  it('should have a city work what comes to another of its player’s close by', async (): Promise<void> => {
    const { at, feel, found, game, grow, player, place, rival, nextTurn } =
        await play(),
      city = found(player, 2, 3),
      working = (): number => game.workedTiles.getByCity(city).length;

    found(rival, 6, 3);
    place(Warrior, player, 2, 3);
    grow(city, 4);
    feel(
      rival,
      50,
      ...at(2, 3)
        .getNeighbours()
        .map((tile): [number, number] => [tile.x(), tile.y()])
    );
    game.extension(cultureStores).forCity(found(rival, 4, 3)).add(100);
    nextTurn(player);
    expect(working()).to.equal(1);

    const other = found(player, 1, 5);

    expect([
      working() > 1,
      heldBy(city)!.length,
      holderOf(at(2, 5)) === player,
      heldBy(other)!.includes(at(2, 5)),
    ]).to.eql([true, 1, true, true]);
  });

  it('should leave everybody where they’ve been put as its borders grow', async (): Promise<void> => {
    const { at, feel, found, game, gather, grow, player, place, nextTurn } =
        await play(),
      city = found(player, 2, 3),
      working = (): string[] =>
        game.workedTiles
          .getByCity(city)
          .map((each) => `${each.tile().x()},${each.tile().y()}`)
          .sort();

    place(Warrior, player, 2, 3);
    grow(city, 4);
    gather(city, 200);
    nextTurn(player);

    const [first] = game.workedTiles
      .getByCity(city)
      .filter((each) => each.tile() !== city.tile());

    game.workedTiles.unregister(first);
    game.specialists.register(new Citizen(city));

    const before = working();

    expect(holderOf(at(5, 3))).to.equal(null);
    feel(player, 1, [5, 3]);
    nextTurn(player);
    expect(holderOf(at(5, 3)) === player).to.equal(true);
    expect(working()).to.eql(before);
  });

  it('should be taken from who it was, even if it was all they had', async (): Promise<void> => {
    const { build, found, game, gather, grow, player, rival } = await play(),
      city = found(rival, 4, 3);

    found(player, 1, 1);
    gather(city, 1000);
    grow(city, 6);
    build(city, CityWalls);
    game.extension(cultureInCities).forPlayer(city, player).setCulture(10);
    [...game.units.getByPlayer(rival)].forEach((unit) => unit.destroy());
    city.capture(player);

    expect(unrestIn(city, game)).to.be.greaterThan(0);
    expect(
      game.cityImprovements
        .getByCity(city)
        .some((each) => each instanceof CityWalls)
    ).to.equal(false);
  });

  it('should be over its unrest when given to those it’s most like', async (): Promise<void> => {
    const { found, game, player, rival } = await play(),
      cities = [found(rival, 2, 3), found(rival, 6, 3)];

    cities.forEach((city) =>
      game.extension(cityTempers).forCity(city).setUnrest(5)
    );
    game.extension(cultureInCities).forPlayer(cities[0], player).setCulture(99);
    cities.forEach((city) => city.transfer(player));
    expect(cities.map((city) => unrestIn(city, game))).to.eql([0, 5]);
  });

  it('should still be most like whoever gives it away, even if it was all they had', async (): Promise<void> => {
    const { found, game, gather, player, rival } = await play(),
      city = found(rival, 2, 3);

    gather(city, 1000);
    game.extension(cultureInCities).forPlayer(city, player).setCulture(1);
    game.extension(cityTempers).forCity(city).setUnrest(5);
    [...game.units.getByPlayer(rival)].forEach((unit) => unit.destroy());
    city.transfer(player);
    expect(unrestIn(city, game)).to.equal(5);
  });

  it('should be rid of soldiers with nowhere to go', async (): Promise<void> => {
    const { found, game, place, player, rival } = await play(),
      city = found(rival, 2, 3),
      guard = place(Warrior, rival, 2, 3);

    game.interactions.register(new Peace(player, rival, game.rules));
    game.playerWorlds
      .entries()[0]
      .entries()
      .forEach((each: any) => {
        const tile = each.tile?.() ?? each;

        if (holderOf(tile) === null) {
          game.extension(cultureOnTiles).add(tile, player, 99);
        }
      });
    city.transfer(player);
    expect(guard.destroyed() || guard.tile() !== city.tile()).to.equal(true);
  });

  it('should count as grown however little it makes', async (): Promise<void> => {
    const { found, game, gather, player, turn } = await play(),
      city = found(player, 2, 3),
      told: unknown[] = [];

    game.engine.on('city:culture-grown', (...args: unknown[]) =>
      told.push(args)
    );
    turn(city);
    expect(told.length).to.equal(0);

    // Tenths don't quite add up to what they should.
    for (let count = 0; count < 60; count++) {
      gather(city, 0.1);
    }

    game.turn.increment();
    turn(city);
    expect([cultureOf(city, game) < 10.001, told.length]).to.eql([true, 1]);
  });
});

describe('a city that would sooner be somebody else’s', (): void => {
  const restless = async () => {
    const played = await play(),
      { feel, found, gather, player, rival, roll } = played,
      theirs = found(rival, 4, 3),
      city = found(player, 2, 3);

    found(player, 7, 6);
    gather(theirs, 10);
    feel(rival, 1000, [2, 3]);
    roll(0.05);

    return { ...played, city, theirs };
  };

  it('should be unhappier, and the more so at war', async (): Promise<void> => {
    const { city, felt, game, player, rival } = await restless(),
      others = felt(rival, 2, 3),
      total = others + felt(player, 2, 3);

    game.interactions.register(new Peace(player, rival, game.rules));
    expect(cultureAnger(city, game)).to.equal(
      Math.floor((400 * others) / total)
    );
    game.interactions
      .filter((each) => each instanceof Peace)
      .forEach((each) => game.interactions.unregister(each));
    game.interactions.register(new War(player, rival, game.rules));
    expect(cultureAnger(city, game)).to.equal(
      Math.floor((400 * Math.floor(others * 1.5)) / total)
    );
  });

  it('should rise, and go over the next time', async (): Promise<void> => {
    const { city, game, place, player, rival, roll } = await restless(),
      guard = place(Warrior, player, 2, 3),
      told: string[] = [];

    game.interactions.register(new Peace(player, rival, game.rules));
    ['city:unrest', 'city:captured'].forEach((event) =>
      game.engine.on(event, () => told.push(event))
    );
    expect(pullOf(city, rival, game)).to.be.greaterThan(
      holdOn(city, rival, game)
    );

    // They don't think of it.
    roll(0.1);
    mayRevolt(city, game);
    expect(told).to.eql([]);

    // A low roll is enough to think of it, and not to do it.
    roll(0);
    mayRevolt(city, game);
    expect(told).to.eql([]);

    const rolls = [0, 0.99, 0, 0.99];

    (game as any).rng = Object.assign(() => rolls.shift() ?? 0, game.rng);
    mayRevolt(city, game);
    expect(told).to.eql(['city:unrest']);
    expect(city.player() === player).to.equal(true);
    expect(guard.damage()).to.equal(50);
    expect(unrestIn(city, game)).to.be.greaterThan(1);

    // Not again until it's over.
    mayRevolt(city, game);
    expect(rolls).lengthOf(2);
    game.extension(cityTempers).forCity(city).setUnrest(0);
    mayRevolt(city, game);
    expect(city.player() === rival).to.equal(true);
    expect([
      game.cityGrowth.getByCity(city).size(),
      unrestIn(city, game),
      guard.destroyed(),
      guard.tile() === city.tile(),
    ]).to.eql([1, 0, false, false]);
    expect(
      game.units.getByTile(city.tile()).map((unit) => unit.player() === rival)
    ).to.eql([true]);
  });

  it('should never go back to whoever has held it', async (): Promise<void> => {
    const { city, game, rival } = await restless(),
      entry = game.extension(cultureInCities).forPlayer(city, rival),
      rolls = [0, 0.99];

    entry.setRevolts(3);
    entry.setWasTheirs();
    (game as any).rng = Object.assign(() => rolls.shift() ?? 0, game.rng);
    mayRevolt(city, game);
    expect(city.player() === rival).to.equal(false);
    expect(entry.revolts()).to.equal(4);
  });

  it('should be held by soldiers enough, and by twice as few at war', async (): Promise<void> => {
    const { city, game, place, player, rival } = await restless();

    game.interactions.register(new Peace(player, rival, game.rules));

    const [before] = [holdOn(city, rival, game)];

    place(Workers, player, 2, 3);
    expect(holdOn(city, rival, game)).to.equal(before);
    place(Tank, player, 2, 3);

    const held = holdOn(city, rival, game);

    expect(held).to.be.greaterThan(before);
    game.interactions
      .filter((each) => each instanceof Peace)
      .forEach((each) => game.interactions.unregister(each));
    game.interactions.register(new War(player, rival, game.rules));
    expect(holdOn(city, rival, game)).to.equal(held * 2);
  });
});

describe('the years', (): void => {
  it('should go by more slowly as they go on', (): void => {
    expect([1, 2, 76, 136, 501, 503].map(yearOf)).to.eql([
      -4000, -3960, -1000, 500, 2050, 2051,
    ]);
  });
});

describe('a saved game', (): void => {
  it('should keep its culture, unrest and who built what', async (): Promise<void> => {
    const { build, found, game, gather, grow, player, rival } = await play(),
      city = found(rival, 2, 3),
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
        each.classes.register(Gold, Grassland, Road, TileOwner);
        registerClasses(each);

        return each;
      },
      loaded = withRules(new Game());

    found(rival, 6, 3);
    gather(city, 100);
    grow(city, 5);
    city.capture(player);
    build(city, Library);
    // And how far something on the land has grown.
    game
      .extension(growths)
      .add(game.tileImprovements.getByTile(city.tile())[0], 7);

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

    const again = loaded.cities
        .filter((each) => each.name() === city.name())
        .pop()!,
      them = loaded.players.entries()[1];

    expect([
      cultureOf(again, loaded, them),
      unrestIn(again, loaded),
      mostPeopleIn(again, loaded),
      holderOf(again.tile()) === again.player(),
    ]).to.eql([100, unrestIn(city, game), 5, true]);
    expect(
      loaded.extension(cultureOnTiles).valueOf(again.tile(), them)
    ).to.equal(2);
    expect(
      loaded
        .extension(growths)
        .valueOf(loaded.tileImprovements.getByTile(again.tile())[0])
    ).to.equal(7);
    expect(
      loaded.extension(builtBys).filter((each: BuiltBy) => each.year() < 0)
    ).not.to.eql([]);
  });
});
