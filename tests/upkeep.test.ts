import '../index';
import {
  CultureProcess,
  ResearchProcess,
  Wealth,
} from '../processes/Processes';
import { Culture, Gold, Production, Research, Trade } from '../city/Yields';
import { Grassland, Ocean } from '../world/Terrains';
import {
  Ceasefire,
  Peace,
  War,
} from '@civ-clone/library-diplomacy/Declarations';
import { Settlers, Warrior } from '../unit/Units';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { Barracks, Courthouse, Forge, Harbour } from '../buildings/Buildings';
import { GlobeTheatre, NationalPark } from '../buildings/NationalWonders';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Player from '@civ-clone/core-player/Player';
import { RightOfPassageTerm } from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { Road } from '../improvements/TileImprovements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { costsOf, inflationFor } from '../treasury/lib/costs';
import { expect } from 'chai';
import { isCelebrating } from '../happiness/lib/celebration';
import { maintenanceOf } from '../treasury/lib/maintenance';
import { play as playOn } from './lib/play';
import { routesOf } from '../trade/lib/routes';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { turnsOnStrike } from '../treasury/lib/strike';

const play = async (...args: Parameters<typeof playOn>) => {
  const played = await playOn(...args),
    { at, found, game, player } = played;

  return {
    ...played,
    build: (city: City, ...types: (typeof CityImprovement)[]): void =>
      types.forEach((Type) => void new Type(city, game.rules)),
    /** A city of a size, on land of its own. */
    town: (by: Player, x: number, y: number, size = 1): City => {
      const city = found(by, x, y);

      for (let people = 1; people < size; people++) {
        game.cityGrowth.getByCity(city).grow();
      }

      game.extension(tileOwners).claim(at(x, y), city);

      return city;
    },
    road: (...places: [x: number, y: number][]): void =>
      places.forEach(([x, y]) => void new Road(at(x, y), game.rules)),
    links: (city: City): [string, number][] =>
      routesOf(city, game).map(({ city: other, commerce }) => [
        other.name(),
        commerce,
      ]),
    costs: (by: Player = player): { [source: string]: number } =>
      Object.fromEntries(
        costsOf(by, game).map(({ source, value }) => [source, value])
      ),
    agree: (from: Player, to: Player): void =>
      void game
        .extension(agreements)
        .register(
          new Agreement(from, to, [new RightOfPassageTerm(from, to)], 20, 1)
        ),
    begin: (city: City, Item: unknown): void =>
      game.cityBuilds.getByCity(city).build(Item as any),
    treasury: game.playerTreasuries.getByPlayer(player)[0],
    startTurn: (): void => void game.rules.process(TurnStart, player),
  };
};

describe('trade routes', (): void => {
  it('should go to the cities one is joined to, and as many as its advances and buildings allow', async (): Promise<void> => {
    const { build, learn, links, makes, player, road, town } = await play(),
      capital = town(player, 1, 1),
      near = town(player, 3, 1),
      far = town(player, 5, 1);

    const before = makes(capital, Trade);

    expect(links(capital)).to.eql([]);
    road([2, 1], [4, 1]);
    expect([capital, near, far].map(links)).to.eql([
      [['3-1', 1]],
      [['1-1', 1]],
      [['1-1', 1]],
    ]);
    expect(makes(capital, Trade)).to.equal(before + 1);
    learn(player, 'Currency');
    expect(links(capital).length).to.equal(2);
    // Half as much again is still not two.
    build(near, Harbour);
    expect(links(near)[0][1]).to.equal(1);
  });

  it('should be worth more overseas and abroad, with open borders, and one city abroad is one route', async (): Promise<void> => {
    // A strait down the fourth column, and the sea down the last.
    const { agree, at, game, learn, links, player, rival, town } = await play(
        1,
        (x) => (x === 4 || x === 8 ? new Ocean() : new Grassland())
      ),
      city = town(player, 3, 1, 12),
      other = town(player, 3, 5),
      theirs = town(rival, 5, 1);

    // They'd go by the ocean, which is as good as Coast once it's sailed.
    learn(player, 'Sailing', 'Astronomy');
    learn(rival, 'Sailing', 'Astronomy');
    expect(at(4, 1).isWater()).to.equal(true);
    game.interactions.register(new Peace(player, rival, game.rules));
    agree(player, rival);
    expect(links(city)).to.eql([['3-5', 1]]);
    agree(rival, player);
    // 100, for twelve people 10, overseas 100 and abroad 150.
    expect(links(city)).to.eql([['5-1', 3]]);
    // Somebody already trades with it.
    expect(links(other)).to.eql([['3-1', 1]]);
    expect(links(theirs).length).to.equal(1);
  });

  it('should be worth less abroad until there has been peace for a while', async (): Promise<void> => {
    const { agree, game, links, player, rival, road, town } = await play(),
      city = town(player, 1, 1);

    town(rival, 3, 1);
    road([2, 1]);
    agree(player, rival);
    agree(rival, player);
    game.interactions.register(new War(player, rival, game.rules));
    expect(links(city)).to.eql([]);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(links(city)).to.eql([['3-1', 1]]);

    for (let turns = 0; turns < 40; turns++) {
      game.turn.increment();
    }

    expect(links(city)).to.eql([['3-1', 2]]);
  });

  it('should be worth less abroad for as long as a war has only stopped', async (): Promise<void> => {
    const { agree, game, links, player, rival, road, town } = await play(),
      city = town(player, 1, 1);

    town(rival, 3, 1);
    road([2, 1]);
    agree(player, rival);
    agree(rival, player);
    game.interactions.register(new War(player, rival, game.rules));
    game.interactions.register(new Ceasefire(player, rival, game.rules));
    expect(links(city)).to.eql([['3-1', 1]]);

    for (let turns = 0; turns < 40; turns++) {
      game.turn.increment();
    }

    expect(links(city)).to.eql([['3-1', 1]]);
  });
});

describe('what a player pays', (): void => {
  it('should be for each city by how far off it is, and for how many there are', async (): Promise<void> => {
    const { build, costs, game, player, town } = await play(),
      capital = town(player, 1, 1),
      far = town(player, 5, 1);

    // Nothing for the distance, and 31 for each of two cities.
    expect(maintenanceOf(capital, game)).to.equal(62);
    // 25 gold, for 4 of a most of 5 tiles, and at 50% and 75%.
    expect(maintenanceOf(far, game)).to.equal(662);
    expect(costs()).to.eql({ upkeep: -7 });
    build(far, Courthouse);
    expect(maintenanceOf(far, game)).to.equal(331);
    expect(costs()).to.eql({ upkeep: -3 });
  });

  it('should be for colonies by how many there are on the same land', async (): Promise<void> => {
    const { build, game, player, town } = await play(1, (x) =>
        x === 4 || x === 8 ? new Ocean() : new Grassland()
      ),
      capital = town(player, 1, 1),
      [colony] = [town(player, 6, 1), town(player, 6, 3), town(player, 6, 5)];

    // 600 for 4 tiles, 31 for each of 4, and twice 67 squared over a hundred.
    expect(maintenanceOf(colony, game)).to.equal(600 + 124 + 179);
    expect(maintenanceOf(capital, game)).to.equal(124);
  });

  it('should be for units beyond those they have for nothing, and for those abroad', async (): Promise<void> => {
    const { at, costs, game, place, player, town } = await play(),
      city = town(player, 1, 1, 5);

    // 8, 4 and one for five people.
    for (let count = 0; count < 13; count++) {
      place(Warrior, player, 1, 1);
    }

    expect(costs()['unit-upkeep']).to.equal(undefined);

    for (let count = 0; count < 12; count++) {
      place(Warrior, player, 3, 1);
    }

    // Half a gold each, and half that again for the eight abroad.
    expect(costs()['unit-upkeep']).to.equal(-6);
    expect(costs().supply).to.equal(-2);
    game.extension(tileOwners).claim(at(3, 1), city);
    expect(costs().supply).to.equal(undefined);
  });

  it('should go up as the game goes on', async (): Promise<void> => {
    const { costs, game, place, player, town } = await play(),
      turns = (count: number): void => {
        for (let turn = 0; turn < count; turn++) {
          game.turn.increment();
        }
      };

    town(player, 1, 1);

    for (let count = 0; count < 50; count++) {
      place(Warrior, player, 1, 1);
    }

    turns(90 - game.turn.value());
    expect(inflationFor(player, game)).to.equal(0);
    turns(100);
    expect(inflationFor(player, game)).to.equal(23);
    expect(costs()).to.eql({ 'unit-upkeep': -19, inflation: -4 });
  });

  it('should be nothing for the barbarians', async (): Promise<void> => {
    const { barbarians, costs, town } = await play();

    town(barbarians, 1, 1);
    expect(costs(barbarians)).to.eql({});
  });

  it('should be what the treasury says it gains', async (): Promise<void> => {
    const { player, startTurn, town, treasury } = await play();

    town(player, 1, 1);
    town(player, 5, 1);
    treasury.set(50);

    const perTurn = treasury.perTurn();

    startTurn();
    expect(treasury.value()).to.equal(50 + perTurn);
    expect(perTurn).to.be.lessThan(0);
  });
});

describe('a strike', (): void => {
  it('should lose a unit the second time, and never the last on guard or Settlers first', async (): Promise<void> => {
    const { game, place, player, startTurn, town, treasury } = await play(),
      unpaid: unknown[] = [];

    town(player, 1, 1);
    town(player, 5, 5);
    town(player, 6, 1);

    const guard = place(Warrior, player, 1, 1),
      settlers = place(Settlers, player, 3, 3),
      away = place(Warrior, player, 3, 3);

    game.engine.on('unit:unpaid', (unit: unknown) => unpaid.push(unit));
    startTurn();
    expect(treasury.value()).to.equal(0);
    expect(turnsOnStrike(player, game)).to.equal(1);
    expect(unpaid.length).to.equal(0);
    startTurn();
    expect(unpaid.length).to.equal(1);
    expect([away, guard, settlers].map((unit) => unit.destroyed())).to.eql([
      true,
      false,
      false,
    ]);
    treasury.set(500);
    startTurn();
    // It isn't forgotten: the next time is as bad as if it had never stopped.
    expect(turnsOnStrike(player, game)).to.equal(2);
    expect(unpaid.length).to.equal(1);
    place(Warrior, player, 3, 3);
    treasury.set(0);
    startTurn();
    expect(turnsOnStrike(player, game)).to.equal(3);
    expect(unpaid.length).to.equal(2);
  });
});

describe('a process', (): void => {
  it('should turn what a city makes into gold or research, once it’s known how', async (): Promise<void> => {
    const { begin, build, builds, learn, makes, player, town } = await play(),
      city = town(player, 2, 2, 3),
      [gold, research, production, culture] = [
        Gold,
        Research,
        Production,
        Culture,
      ].map((Type) => makes(city, Type));

    expect(builds(city)).not.to.include('Wealth');
    learn(player, 'Currency', 'Alphabet');
    expect(builds(city)).to.include.members(['Wealth', 'ResearchProcess']);
    expect(builds(city)).not.to.include('CultureProcess');
    begin(city, Wealth);
    expect(production).to.be.greaterThan(0);
    expect(makes(city, Gold)).to.equal(gold + production);
    begin(city, ResearchProcess);
    expect(makes(city, Gold)).to.equal(gold);
    expect(makes(city, Research)).to.equal(research + production);
    build(city, Forge);
    expect(makes(city, Research)).to.equal(
      research + Math.floor(production * 1.25)
    );
    learn(player, 'Music');
    expect(builds(city)).to.include('CultureProcess');
    begin(city, CultureProcess);
    expect(makes(city, Culture)).to.equal(
      culture + Math.floor(production * 1.25)
    );
  });

  it('should leave what was over, and go on until something else is waiting', async (): Promise<void> => {
    const { begin, game, learn, player, town, turn } = await play(),
      city = town(player, 2, 2),
      cityBuild = game.cityBuilds.getByCity(city),
      name = (): string =>
        (cityBuild.building()?.item() as unknown as { name: string }).name;

    const told: unknown[] = [];

    game.engine.on('city:building-held' as any, (held: unknown) =>
      told.push(held)
    );
    learn(player, 'Currency');
    begin(city, Wealth);
    turn(city);
    turn(city);
    expect([name(), cityBuild.progress().value()]).to.eql(['Wealth', 0]);
    // Nor is it told of as something that waits.
    expect(told.length).to.equal(0);
    cityBuild.enqueue(Barracks as any);
    turn(city);
    expect([name(), cityBuild.progress().value()]).to.eql(['Barracks', 0]);
  });
});

describe('We Love the King Day', (): void => {
  it('should be had by a large, happy, healthy city now and then, and cost nothing', async (): Promise<void> => {
    const { build, game, player, rival, startTurn, town, treasury } =
        await play(),
      city = town(player, 2, 2, 8),
      small = town(player, 5, 2, 3),
      ended: unknown[] = [];

    game.engine.on('city:leader-celebration-ended', (each: unknown) =>
      ended.push(each)
    );
    treasury.set(1000);
    (game as any).rng = () => 0;
    startTurn();
    // Eight are too many to be happy here.
    expect(isCelebrating(city, game)).to.equal(false);

    [city, small].forEach((each) => build(each, GlobeTheatre, NationalPark));
    expect(maintenanceOf(city, game)).to.be.greaterThan(0);
    startTurn();
    expect([city, small].map((each) => isCelebrating(each, game))).to.eql([
      true,
      false,
    ]);
    expect(maintenanceOf(city, game)).to.equal(0);

    (game as any).rng = () => 0.5;
    startTurn();
    expect(isCelebrating(city, game)).to.equal(false);
    expect([ended.length, ended[0] === city]).to.eql([1, true]);

    // Nor does it go on for whoever takes the city.
    (game as any).rng = () => 0;
    startTurn();
    expect(isCelebrating(city, game)).to.equal(true);
    city.capture(rival);
    expect([city.player() === rival, isCelebrating(city, game)]).to.eql([
      true,
      false,
    ]);
    expect(ended.length).to.equal(1);
  });
});
