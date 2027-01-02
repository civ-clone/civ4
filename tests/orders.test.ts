import '../index';
import * as Actions from '../unit/Actions';
import * as Advances from '../science/Advances';
import * as Promotions from '../promotions/Promotions';
import * as Units from '../unit/Units';
import {
  Camp,
  Cottage,
  Farm,
  FishingBoats,
  Lumbermill,
  Mine,
  Road,
  Railroad,
  Town,
  Village,
} from '../improvements/TileImprovements';
import FeatureCleared from '../improvements/Rules/FeatureCleared';
import { Forest, Hill, River, SeaIce } from '../world/TerrainFeatures';
import { Fish } from '../resources/Resources';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Effect from '@civ-clone/core-rule/Effect';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import { expect } from 'chai';
import { play as playUnits } from './lib/play';
import { stepCost } from '../unit/lib/stepCost';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { workerJobs } from '../unit/workerJobs';
import { unitTable } from '../unit/unitTable';

const {
  Archer,
  Axeman,
  Bear,
  Caravel,
  Carrier,
  Catapult,
  Destroyer,
  Explorer,
  Fighter,
  Galley,
  Gunship,
  HorseArcher,
  MissileCruiser,
  CruiseMissile,
  Privateer,
  Settlers,
  Spy,
  Submarine,
  Swordman,
  Tank,
  Transport,
  Trireme,
  Warrior,
  WorkBoat,
  Workers,
} = Units as unknown as { [name: string]: typeof Unit };

const play = async (seed = 1) => {
  const played = await playUnits(seed),
    { at, game } = played;

  return {
    ...played,
    /** The names of what `unit` may do on, or to, a tile. */
    orders: (unit: Unit, x: number, y: number): string[] =>
      unit.actions(at(x, y)).map(({ constructor }) => constructor.name),
    order: (unit: Unit, name: string, x: number, y: number): void => {
      const action = unit
        .actions(at(x, y))
        .find(({ constructor }) => constructor.name === name);

      expect(action, name).not.to.equal(undefined);
      unit.action(action!);
    },
    nextTurn: (): void => {
      game.turn.increment();
      game.players.forEach((player) => game.rules.process(TurnStart, player));
      game.units.forEach((unit: Unit) => {
        unit.moves().set(unit.movement().value());
        unit.busy()?.validate() && unit.busy()!.process();
      });
    },
    learn: (player: Player, ...names: string[]): void =>
      names.forEach((name) =>
        game.playerResearch
          .getByPlayer(player)
          .addAdvance(
            (Advances as unknown as { [name: string]: typeof Advance })[name]
          )
      ),
    make: (
      Improvement: typeof TileImprovement,
      ...tiles: [number, number][]
    ): void =>
      tiles.forEach(([x, y]) => {
        new Improvement(at(x, y), game.rules);
      }),
    claim: (city: City, ...tiles: [number, number][]): void =>
      tiles.forEach(([x, y]) =>
        game.extension(tileOwners).claim(at(x, y), city)
      ),
    found: (player: Player, x: number, y: number): City => {
      const city = new City(player, at(x, y), 'City', game.rules);

      game.cities.register(city);
      game.extension(tileOwners).claim(at(x, y), city);

      return city;
    },
  };
};

const made = (game: Game, tile: Tile): string[] =>
  game.tileImprovements
    .getByTile(tile)
    .map(({ constructor }) => constructor.name);

describe('moves', (): void => {
  it('should cost what the ground does, but never more than a unit has', async (): Promise<void> => {
    const { at, game, place, player, promote } = await play(),
      warrior = place(Warrior, player, 2, 2),
      rider = place(HorseArcher, player, 2, 2),
      cost = (unit: Unit, x: number, y: number): number =>
        stepCost(unit, at(2, 2), at(x, y), game);

    game.terrainFeatures.register(
      new Forest(at(3, 2).terrain()),
      new Hill(at(2, 3).terrain()),
      new Forest(at(1, 2).terrain()),
      new Hill(at(1, 2).terrain())
    );

    expect([
      cost(rider, 2, 1),
      cost(rider, 3, 2),
      cost(rider, 2, 3),
      cost(rider, 1, 2),
    ]).to.eql([1, 2, 2, 2]);
    expect(cost(warrior, 3, 2)).to.equal(1);

    promote(
      warrior,
      Promotions.WoodsmanIPromotion,
      Promotions.WoodsmanIIPromotion
    );
    expect(cost(warrior, 3, 2)).to.equal(0.5);
    expect(cost(warrior, 2, 3)).to.equal(1);
    expect(cost(warrior, 2, 1)).to.equal(1);

    promote(rider, Promotions.MobilityPromotion);
    expect(cost(rider, 3, 2)).to.equal(1);
    expect(cost(rider, 1, 2)).to.equal(2);
    expect(cost(rider, 2, 1)).to.equal(1);
  });

  it('should be quicker by road, but for the rivers till they’re bridged, and by nobody else’s in a war', async (): Promise<void> => {
    const {
        at,
        claim,
        found,
        game,
        learn,
        make,
        place,
        player,
        rival,
        promote,
      } = await play(),
      warrior = place(Warrior, player, 2, 2),
      tank = place(Tank, player, 2, 2),
      cost = (unit: Unit): number => stepCost(unit, at(2, 2), at(3, 2), game);

    game.terrainFeatures.register(new Forest(at(3, 2).terrain()));
    make(Road, [2, 2]);
    expect(cost(warrior)).to.equal(1);
    make(Road, [3, 2]);
    expect([cost(warrior), cost(tank)]).to.eql([0.5, 0.5]);

    game.terrainFeatures.register(new River(at(2, 2).terrain(), ['e']));
    expect(cost(warrior)).to.equal(1);
    learn(player, 'Construction', 'Engineering');
    expect(cost(warrior)).to.be.closeTo(1 / 3, 0.001);

    make(Railroad, [2, 2]);
    expect(cost(warrior)).to.be.closeTo(1 / 3, 0.001);
    make(Railroad, [3, 2]);
    // Ten tiles a turn, whoever it is.
    expect(cost(warrior)).to.be.closeTo(0.1, 0.001);
    expect(cost(tank)).to.be.closeTo(0.2, 0.001);

    claim(found(rival, 5, 5), [3, 2]);
    expect(cost(warrior)).to.equal(1);
    promote(warrior, Promotions.CommandoPromotion);
    expect(cost(warrior)).to.be.closeTo(0.1, 0.001);
  });

  it('should go ten tiles by rail in a turn, and no further', async (): Promise<void> => {
    const { make, order, orders, place, player } = await play(),
      warrior = place(Warrior, player, 1, 2);

    make(Railroad, [1, 2], [2, 2]);

    for (let step = 0; step < 10; step++) {
      order(warrior, 'Move', step % 2 ? 1 : 2, 2);
    }

    expect(warrior.moves().value()).to.equal(0);
    expect(warrior.active()).to.equal(false);
    expect(orders(warrior, 2, 2)).to.eql([]);
  });

  it('should be made with any left at all', async (): Promise<void> => {
    const { at, game, order, place, player } = await play(),
      rider = place(HorseArcher, player, 2, 2);

    game.terrainFeatures.register(new Forest(at(4, 2).terrain()));
    order(rider, 'Move', 3, 2);
    expect(rider.moves().value()).to.equal(1);
    order(rider, 'Move', 4, 2);
    expect(rider.tile() === at(4, 2)).to.equal(true);
    expect(rider.moves().value()).to.equal(0);
  });

  it('should not go where nobody can, or where it isn’t known how', async (): Promise<void> => {
    const { at, claim, found, game, learn, place, player } = await play(),
      galley = place(Galley, player, 8, 2),
      boat = place(WorkBoat, player, 8, 2),
      destroyer = place(Destroyer, player, 8, 2),
      enters = (unit: Unit): boolean =>
        canEnter(unit, at(8, 3), at(8, 2), game.rules);

    // Ocean.
    expect([galley, boat, destroyer].map(enters)).to.eql([false, false, true]);
    learn(player, 'Astronomy');
    expect([galley, boat].map(enters)).to.eql([false, true]);
    claim(found(player, 6, 3), [8, 3]);
    expect(enters(galley)).to.equal(true);

    game.terrainFeatures.register(new SeaIce(at(8, 3).terrain()));
    expect(enters(destroyer)).to.equal(false);
  });

  it('should be war, onto the land of somebody at peace with us', async (): Promise<void> => {
    const { at, claim, found, game, order, orders, place, player, rival } =
        await play(),
      peace = new Peace(player, rival, game.rules),
      warrior = place(Warrior, player, 2, 2),
      workers = place(Workers, player, 2, 2);

    claim(found(rival, 5, 5), [3, 2]);
    expect(orders(warrior, 3, 2)).to.include('Move');
    game.interactions.register(peace);

    [warrior, workers].forEach((unit) => {
      expect(orders(unit, 3, 2)).to.include.members(['SneakMove', 'AbortMove']);
      expect(orders(unit, 3, 2)).not.to.include('Move');
    });
    expect(peace.active()).to.equal(true);
    order(warrior, 'SneakMove', 3, 2);
    expect(peace.active()).to.equal(false);
    expect(warrior.tile() === at(3, 2)).to.equal(true);
    expect(orders(workers, 3, 2)).to.include('Move');
  });
});

describe('what’s left of a turn', (): void => {
  it('should be enough for an order, or none', async (): Promise<void> => {
    const { at, game, make, order, orders, place, player } = await play(),
      warrior = place(Warrior, player, 2, 2);

    make(Farm, [2, 3]);
    // What a few steps by road and then by rail can leave.
    warrior.moves().set(1 + 1 / 30);
    order(warrior, 'Move', 2, 3);
    expect(warrior.moves().value()).to.equal(0.1);
    expect(warrior.active()).to.equal(true);
    expect(orders(warrior, 2, 4)).to.include('Move');
    order(warrior, 'Move', 2, 4);
    expect([warrior.moves().value(), warrior.active()]).to.eql([0, false]);

    const rider = place(HorseArcher, player, 2, 3);

    rider.moves().set(1 + 2e-16);
    order(rider, 'Pillage', 2, 3);
    expect([rider.moves().value(), rider.active()]).to.eql([0, false]);
    expect(game.tileImprovements.getByTile(at(2, 3))).lengthOf(0);
  });
});

describe('ships', (): void => {
  it('should each carry what they’re for', async (): Promise<void> => {
    const { place, player } = await play(),
      cargo = [Warrior, Explorer, Catapult, Fighter, CruiseMissile].map(
        (type) => place(type, player, 2, 2)
      ),
      aboard = (ShipType: typeof Unit): boolean[] => {
        const ship = place(ShipType, player, 8, 2) as unknown as ITransport;

        return cargo.map((unit) => ship.canStow(unit));
      };

    expect(aboard(Galley)).to.eql([true, true, true, false, false]);
    expect(aboard(Caravel)).to.eql([false, true, false, false, false]);
    expect(aboard(Carrier)).to.eql([false, false, false, true, false]);
    expect(aboard(MissileCruiser)).to.eql([false, false, false, false, true]);
    unitTable
      .filter(({ entry }) => entry.cargo !== undefined)
      .forEach(({ unit }) => {
        const ship = place(unit, player, 8, 2);

        expect(ship).instanceOf(NavalTransport);
        expect((ship as unknown as ITransport).hasCapacity()).to.equal(true);
      });
  });

  it('should take units along, and put them ashore for the rest of their turn', async (): Promise<void> => {
    const { at, game, nextTurn, order, orders, place, player } = await play(),
      galley = place(Galley, player, 8, 2),
      rider = place(HorseArcher, player, 7, 2);

    order(rider, 'Embark', 8, 2);
    expect(rider.moves().value()).to.equal(1);
    // Being put off doesn't rest it.
    rider.moves().set(0);
    order(galley, 'Unload', 8, 2);
    expect(rider.moves().value()).to.equal(0);
    expect(orders(rider, 7, 2)).to.eql([]);
    nextTurn();

    const owners = game.extension(tileOwners),
      city = new City(player, at(6, 4), 'City', game.rules);

    game.cities.register(city);
    owners.claim(at(8, 3), city);
    order(galley, 'Move', 8, 3);
    expect(rider.tile() === at(8, 3)).to.equal(true);
    expect(rider.moves().value()).to.equal(2);
    order(rider, 'Disembark', 7, 3);
    expect(rider.tile() === at(7, 3)).to.equal(true);
    expect(rider.moves().value()).to.equal(0);
    expect(game.transports.hasUnit(rider)).to.equal(false);
  });
});

describe('a ship in port', (): void => {
  const inPort = async () => {
    const played = await play(),
      { at, found, place, player, rival } = played,
      city = found(player, 7, 2),
      ship = place(Transport, player, 7, 2),
      tank = place(Tank, player, 7, 2);

    return { ...played, city, enemy: place(Warrior, rival, 6, 2), ship, tank };
  };

  it('should take them aboard, where they’re no guard, and put them ashore, where they are', async (): Promise<void> => {
    const { enemy, game, order, orders, ship, tank } = await inPort();

    expect(orders(enemy, 7, 2)).to.include('Attack');
    expect(orders(ship, 7, 2)).not.to.include('Unload');
    order(tank, 'BoardShip', 7, 2);
    expect([game.transports.hasUnit(tank), tank.active()]).to.eql([
      true,
      false,
    ]);
    expect(orders(tank, 7, 2)).not.to.include('BoardShip');
    expect(orders(enemy, 7, 2)).to.include('CaptureCity');

    // Whether or not it has come in with moves to spare.
    ship.moves().set(0);
    order(ship, 'Unload', 7, 2);
    expect([game.transports.hasUnit(tank), tank.active()]).to.eql([
      false,
      true,
    ]);
    expect(orders(enemy, 7, 2)).not.to.include('CaptureCity');
    ship.destroy();
    expect(tank.destroyed()).to.equal(false);
  });

  it('should take only whom it has room for', async (): Promise<void> => {
    const { order, orders, place, player } = await inPort();

    [1, 2, 3, 4].forEach(() =>
      order(place(Warrior, player, 7, 2), 'BoardShip', 7, 2)
    );
    expect(orders(place(Warrior, player, 7, 2), 7, 2)).not.to.include(
      'BoardShip'
    );
  });

  it('should take nobody of a kind it has no room for', async (): Promise<void> => {
    const { orders, place, player } = await inPort();

    expect(orders(place(Warrior, player, 7, 2), 7, 2)).to.include('BoardShip');
    expect(orders(place(Fighter, player, 7, 2), 7, 2)).not.to.include(
      'BoardShip'
    );
  });

  it('should have nobody dig in until they’re ashore', async (): Promise<void> => {
    const { order, orders, place, player, ship } = await inPort(),
      warrior = place(Warrior, player, 7, 2);

    expect(orders(warrior, 7, 2)).to.include('Fortify');
    order(warrior, 'BoardShip', 7, 2);
    expect(orders(warrior, 7, 2)).not.to.include('Fortify');
    order(ship, 'Unload', 7, 2);
    expect(orders(warrior, 7, 2)).to.include('Fortify');
  });
});

describe('aircraft', (): void => {
  it('should go only where they can land', async (): Promise<void> => {
    const { found, orders, place, player } = await play(),
      fighter = place(Fighter, player, 2, 2);

    expect(orders(fighter, 3, 2)).to.eql([]);
    found(player, 3, 2);
    expect(orders(fighter, 3, 2)).to.include('Move');
  });

  it('should be aboard a ship they land on, and no more than it holds', async (): Promise<void> => {
    const { found, game, order, orders, place, player } = await play();

    found(player, 7, 2);
    place(Carrier, player, 8, 2);

    const fighters = [1, 2, 3, 4].map(() => place(Fighter, player, 7, 2));

    fighters.slice(0, 3).forEach((fighter) => {
      expect(orders(fighter, 8, 2)).to.include('LandAircraft');
      expect(orders(fighter, 8, 2)).not.to.include('Move');
      order(fighter, 'LandAircraft', 8, 2);
      expect(game.transports.hasUnit(fighter)).to.equal(true);
    });
    expect(orders(fighters[3], 8, 2)).to.eql([]);
  });
});

describe('attacks', (): void => {
  it('should be one a turn, and leave what moves are left', async (): Promise<void> => {
    const { nextTurn, order, orders, place, player, rival } = await play(),
      tank = place(HorseArcher, player, 2, 2),
      second = place(Tank, player, 2, 2);

    place(Warrior, rival, 3, 2);
    place(Warrior, rival, 3, 2);
    place(Warrior, rival, 3, 2);
    order(tank, 'Attack', 3, 2);
    expect(tank.moves().value()).to.equal(1);
    expect(orders(tank, 3, 2)).not.to.include('Attack');
    expect(orders(tank, 1, 2)).to.include('Move');

    // It has Blitz from the start.
    order(second, 'Attack', 3, 2);
    expect(orders(second, 3, 2)).to.include('Attack');

    nextTurn();
    expect(orders(tank, 3, 2)).to.include('Attack');
  });

  it('should take the winner in, once nobody else is there', async (): Promise<void> => {
    const { at, game, order, place, player, rival } = await play(),
      tank = place(Tank, player, 2, 2);

    place(Warrior, rival, 3, 2);
    place(Settlers, rival, 3, 2);
    place(Workers, rival, 3, 2);

    const heard: unknown[] = [];

    game.engine.on(
      'units:captured',
      (
        by: Unit,
        { captured, destroyed }: { captured: string[]; destroyed: string[] }
      ) => heard.push(captured, destroyed)
    );
    order(tank, 'Attack', 3, 2);
    expect(tank.tile() === at(3, 2)).to.equal(true);
    expect(tank.moves().value()).to.equal(1);
    expect(heard).to.eql([['Settlers', 'Workers'], []]);

    const there = game.units.getByTile(at(3, 2));

    expect(there.map(({ constructor }) => constructor.name).sort()).to.eql([
      'Tank',
      'Workers',
      'Workers',
    ]);
    expect(there.every((unit) => unit.player() === player)).to.equal(true);
    expect(
      there.filter((unit) => unit !== tank).map((unit) => unit.moves().value())
    ).to.eql([0, 0]);
  });

  it('should be no battle with those who can’t fight, but the turn’s one attack all the same', async (): Promise<void> => {
    const { at, barbarians, game, order, orders, place, player, rival } =
        await play(),
      rider = place(HorseArcher, player, 2, 2);

    place(Workers, rival, 3, 2);
    order(rider, 'Attack', 3, 2);
    expect(rider.tile() === at(3, 2)).to.equal(true);
    expect(rider.moves().value()).to.equal(1);
    expect(rider.damage()).to.equal(0);
    place(Warrior, rival, 4, 2);
    expect(orders(rider, 4, 2)).not.to.include('Attack');

    // A gunship takes nobody prisoner.
    const gunship = place(Gunship, player, 2, 4);

    place(Workers, rival, 3, 4);
    order(gunship, 'Attack', 3, 4);
    expect(
      game.units.getByTile(at(3, 4)).every((unit) => unit === gunship)
    ).to.equal(true);

    // Barbarians only kill them.
    const axeman = place(Axeman, barbarians, 2, 6);

    place(Workers, rival, 3, 6);
    order(axeman, 'Attack', 3, 6);
    expect(
      game.units.getByTile(at(3, 6)).map(({ constructor }) => constructor.name)
    ).to.eql(['Axeman']);
  });

  it('should take a city with its last defender, and whoever else is in it', async (): Promise<void> => {
    const { at, found, game, order, orders, place, player, rival } =
        await play(),
      gunship = place(Gunship, player, 2, 2),
      tank = place(Tank, player, 2, 2),
      city = found(rival, 3, 2);

    place(Warrior, rival, 3, 2);
    place(Workers, rival, 3, 2);
    order(gunship, 'Attack', 3, 2);
    // It never takes one.
    expect(gunship.tile() === at(2, 2)).to.equal(true);
    expect(city.player() === rival).to.equal(true);
    expect(
      orders(gunship, 3, 2).filter((name) =>
        ['Attack', 'CaptureCity'].includes(name)
      )
    ).to.eql([]);

    order(tank, 'CaptureCity', 3, 2);
    expect(city.player() === player).to.equal(true);
    expect(
      game.units
        .getByTile(at(3, 2))
        .map((unit) => [unit.constructor.name, unit.player() === player])
    ).to.eql([
      ['Tank', true],
      ['Workers', true],
    ]);

    const next = found(rival, 2, 4),
      other = place(Tank, player, 2, 3);

    place(Warrior, rival, 2, 4);
    order(other, 'Attack', 2, 4);
    expect(next.player() === player).to.equal(true);
    expect(other.tile() === at(2, 4)).to.equal(true);
  });

  it('should be only by those who can, on whom they can hurt', async (): Promise<void> => {
    const { at, game, orders, place, player, rival } = await play(),
      catapult = place(Catapult, player, 2, 2),
      tank = place(Tank, rival, 3, 2);

    expect(orders(catapult, 3, 2)).to.include('Attack');
    tank.setDamage(90);
    expect(orders(catapult, 3, 2)).not.to.include('Attack');
    expect(orders(place(Workers, player, 2, 2), 3, 2)).to.eql([]);

    // Ships fight at sea, and nobody else does.
    const destroyer = place(Destroyer, player, 8, 2);

    place(Warrior, rival, 7, 2);
    expect(orders(destroyer, 7, 2)).not.to.include('Attack');

    const galley = place(Galley, rival, 8, 5) as unknown as NavalTransport,
      archer = place(Archer, rival, 8, 5);

    galley.stow(archer, archer.tile());
    expect(orders(place(Axeman, player, 7, 5), 8, 5)).not.to.include('Attack');
    expect(orders(place(Destroyer, player, 8, 4), 8, 5)).to.include('Attack');

    // From a ship, but not by what only wears others down.
    const ours = place(Galley, player, 8, 1) as unknown as NavalTransport,
      [gun, axeman] = [Catapult, Axeman].map((type) =>
        place(type, player, 8, 1)
      );

    [gun, axeman].forEach((unit) => ours.stow(unit, unit.tile()));
    expect(orders(gun, 7, 2)).not.to.include('Attack');
    expect(orders(axeman, 7, 2)).to.include('Attack');
    expect(at(7, 2).isLand()).to.equal(true);
    expect(game.units.getByTile(at(8, 1))).lengthOf(3);
  });

  it('should cost a winner who stays what the step would', async (): Promise<void> => {
    const { at, game, order, place, player, rival } = await play(),
      tank = place(Tank, player, 2, 2);

    game.terrainFeatures.register(new Forest(at(3, 2).terrain()));
    place(Warrior, rival, 3, 2);
    place(Warrior, rival, 3, 2);
    order(tank, 'Attack', 3, 2);
    expect(tank.tile() === at(2, 2)).to.equal(true);
    expect(tank.moves().value()).to.equal(0);
    expect(tank.active()).to.equal(false);
  });

  it('should be war on somebody at peace with us, but not by a privateer', async (): Promise<void> => {
    const { game, order, orders, place, player, rival } = await play(),
      peace = new Peace(player, rival, game.rules),
      privateer = place(Privateer, player, 8, 2),
      tank = place(Tank, player, 2, 2);

    game.interactions.register(peace);
    place(Galley, rival, 8, 3);
    place(Warrior, rival, 3, 2);
    expect(orders(privateer, 8, 3)).to.include('Attack');
    order(privateer, 'Attack', 8, 3);
    expect(peace.active()).to.equal(true);

    expect(orders(tank, 3, 2)).not.to.include('Attack');
    order(tank, 'SneakAttack', 3, 2);
    expect(peace.active()).to.equal(false);
  });

  it('should put a winner ashore from its ship', async (): Promise<void> => {
    const { at, game, order, place, player, rival } = await play(),
      galley = place(Galley, player, 8, 2) as unknown as NavalTransport,
      tank = place(Tank, player, 8, 2);

    galley.stow(tank, tank.tile());
    place(Warrior, rival, 7, 2);
    order(tank, 'Attack', 7, 2);
    expect(tank.tile() === at(7, 2)).to.equal(true);
    expect(game.transports.hasUnit(tank)).to.equal(false);
    // Going ashore is all it does that turn.
    expect(tank.moves().value()).to.equal(0);
  });

  it('should not be where a unit couldn’t follow', async (): Promise<void> => {
    const { at, game, orders, place, player, rival } = await play(),
      trireme = place(Trireme, player, 8, 2),
      destroyer = place(Destroyer, player, 8, 2);

    game.terrainFeatures.register(new SeaIce(at(8, 3).terrain()));
    place(WorkBoat, rival, 8, 3);
    [trireme, destroyer].forEach((ship) =>
      expect(orders(ship, 8, 3)).not.to.include('Attack')
    );
  });

  it('should be used up by one that gets away', async (): Promise<void> => {
    const { game, orders, order, place, player, rival } = await play(),
      catapult = place(Catapult, player, 2, 2);

    place(Warrior, rival, 3, 2);
    order(catapult, 'Attack', 3, 2);
    catapult.moves().set(1);
    // One it could still hurt.
    place(Warrior, rival, 3, 2);
    expect(orders(catapult, 3, 2)).not.to.include('Attack');
    expect(game.units.getByPlayer(player)).lengthOf(1);
  });

  it('should be used up by pulling back', async (): Promise<void> => {
    const { orders, order, place, player, rival } = await play(),
      catapult = place(Catapult, player, 2, 2);

    // It stops at the most it can do.
    place(Warrior, rival, 3, 2);
    order(catapult, 'Attack', 3, 2);
    expect(catapult.destroyed()).to.equal(false);
    catapult.moves().set(1);
    expect(orders(catapult, 3, 2)).not.to.include('Attack');
    expect(orders(catapult, 1, 2)).to.include('Move');
  });

  it('should not go through the land of somebody at peace with us', async (): Promise<void> => {
    const { barbarians, claim, found, game, orders, place, player, rival } =
        await play(),
      tank = place(Tank, player, 2, 2);

    claim(found(rival, 5, 2), [3, 2], [2, 3]);
    place(Warrior, barbarians, 3, 2);
    expect(orders(tank, 3, 2)).to.include('Attack');
    game.interactions.register(new Peace(player, rival));
    expect(
      orders(tank, 3, 2).filter((name) =>
        ['Attack', 'SneakAttack'].includes(name)
      )
    ).to.eql([]);
    place(Warrior, rival, 2, 3);
    expect(orders(tank, 2, 3)).to.include('SneakAttack');
  });
});

describe('peace', (): void => {
  it('should hold whoever else of ours is let by there', async (): Promise<void> => {
    const { claim, found, game, orders, place, player, rival } = await play(),
      tank = place(Tank, player, 2, 2),
      destroyer = place(Destroyer, player, 8, 2);

    claim(found(rival, 5, 5), [3, 2], [8, 3]);
    // There since before it was made.
    place(Warrior, player, 3, 2);
    game.interactions.register(new Peace(player, rival, game.rules));
    place(Spy, player, 3, 2);
    place(Submarine, player, 8, 3);

    const caravel = place(Caravel, player, 8, 3) as unknown as NavalTransport,
      explorer = place(Explorer, player, 8, 3);

    caravel.stow(explorer, explorer.tile());
    place(Privateer, player, 8, 3);
    (
      [
        [tank, 3, 2],
        [destroyer, 8, 3],
      ] as [Unit, number, number][]
    ).forEach(([unit, x, y]) => {
      expect(orders(unit, x, y)).to.include('SneakMove');
      expect(orders(unit, x, y)).not.to.include('Move');
    });
  });

  it('should be broken by fighting a privateer in their waters, but not out of them', async (): Promise<void> => {
    const { at, claim, found, game, order, orders, place, player, rival } =
        await play(),
      peace = new Peace(player, rival, game.rules),
      destroyer = place(Destroyer, player, 8, 2);

    claim(found(rival, 5, 5), [8, 3]);
    game.interactions.register(peace);
    place(Privateer, rival, 8, 3);
    expect(orders(destroyer, 8, 3)).not.to.include('Attack');
    order(destroyer, 'SneakAttack', 8, 3);
    expect(destroyer.tile() === at(8, 3)).to.equal(true);
    expect(peace.active()).to.equal(false);

    // In nobody's, it's no business of theirs.
    const other = new Peace(player, rival, game.rules),
      second = place(Destroyer, player, 8, 5);

    game.interactions.register(other);
    place(Privateer, rival, 8, 6);
    order(second, 'Attack', 8, 6);
    expect(second.tile() === at(8, 6)).to.equal(true);
    expect(other.active()).to.equal(true);
  });

  it('should let us at others where we’re let in', async (): Promise<void> => {
    const {
        at,
        barbarians,
        claim,
        found,
        game,
        order,
        orders,
        place,
        player,
        rival,
      } = await play(),
      tank = place(Tank, player, 2, 2);

    claim(found(rival, 5, 2), [3, 2]);
    place(Warrior, barbarians, 3, 2);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(orders(tank, 3, 2)).not.to.include('Attack');
    game.rules.register(new MayEnterLand(new Effect(() => true)));
    order(tank, 'Attack', 3, 2);
    expect(tank.tile() === at(3, 2)).to.equal(true);
  });
});

describe('animals', (): void => {
  it('should kill who can’t fight, and go where they were', async (): Promise<void> => {
    const { at, barbarians, game, order, orders, place, rival } = await play(),
      bear = place(Bear, barbarians, 2, 2);

    place(Settlers, rival, 3, 2);
    order(bear, 'Attack', 3, 2);
    expect(game.units.getByTile(at(3, 2)).map((unit) => unit === bear)).to.eql([
      true,
    ]);
    expect(orders(bear, 4, 2)).to.eql([]);

    const second = place(Bear, barbarians, 2, 5);

    place(Warrior, rival, 3, 5).setDamage(90);
    place(Workers, rival, 3, 5);
    order(second, 'Attack', 3, 5);
    expect(
      game.units.getByTile(at(3, 5)).map((unit) => unit === second)
    ).to.eql([true]);
  });

  it('should keep to where nobody lives', async (): Promise<void> => {
    const { at, barbarians, claim, found, game, make, orders, place, rival } =
        await play(),
      bear = place(Bear, barbarians, 2, 2);

    expect(orders(bear, 3, 2)).to.include('Move');
    place(Warrior, rival, 3, 2);
    expect(orders(bear, 3, 2)).to.include('Attack');
    claim(found(rival, 5, 2), [3, 2], [3, 1]);
    expect(orders(bear, 3, 2)).to.eql([]);
    expect(orders(bear, 3, 1)).to.eql([]);

    // Nor onto what's been made, or what's of use to somebody.
    make(Farm, [1, 2]);
    make(Road, [1, 3]);
    game.terrainFeatures.register(new Fish(at(2, 3).terrain()));
    expect(orders(bear, 1, 2)).to.eql([]);
    expect(orders(bear, 2, 3)).to.eql([]);
    expect(orders(bear, 1, 3)).to.include('Move');

    const beside = place(Bear, barbarians, 5, 3);

    expect(orders(beside, 5, 2)).to.eql([]);
    place(Warrior, rival, 5, 2);
    expect(orders(beside, 5, 2)).to.eql([]);
  });
});

describe('pillaging', (): void => {
  it('should be by those who can get at it, and not by who’s let by', async (): Promise<void> => {
    const { at, claim, found, game, make, orders, place, player, rival } =
        await play(),
      submarine = place(Submarine, player, 8, 2),
      privateer = place(Privateer, player, 8, 2),
      galley = place(Galley, player, 8, 2) as unknown as NavalTransport,
      axeman = place(Axeman, player, 8, 2);

    galley.stow(axeman, axeman.tile());
    make(FishingBoats, [8, 2]);
    claim(found(rival, 6, 2), [8, 2]);
    expect(orders(axeman, 8, 2)).not.to.include('Pillage');
    expect(orders(submarine, 8, 2)).to.include('Pillage');
    expect(orders(privateer, 8, 2)).to.include('Pillage');
    game.interactions.register(new Peace(player, rival));
    expect(orders(submarine, 8, 2)).not.to.include('Pillage');
    expect(orders(privateer, 8, 2)).to.include('Pillage');
    expect(at(8, 2).isWater()).to.equal(true);
  });

  it('should take what’s been made before the road, at once, for a move each', async (): Promise<void> => {
    const {
        at,
        claim,
        found,
        game,
        make,
        order,
        orders,
        place,
        player,
        rival,
      } = await play(),
      rider = place(HorseArcher, player, 3, 2);

    claim(found(rival, 5, 5), [3, 2]);
    make(Road, [3, 2]);
    make(Town, [3, 2]);
    order(rider, 'Pillage', 3, 2);
    expect(made(game, at(3, 2)).sort()).to.eql(['Road', 'Village']);
    expect(rider.moves().value()).to.equal(1);
    expect(rider.active()).to.equal(true);
    order(rider, 'Pillage', 3, 2);
    expect(made(game, at(3, 2)).sort()).to.eql(['Hamlet', 'Road']);
    expect(rider.moves().value()).to.equal(0);

    const second = place(HorseArcher, player, 3, 2);

    order(second, 'Pillage', 3, 2);
    order(second, 'Pillage', 3, 2);
    expect(made(game, at(3, 2))).to.eql(['Road']);

    const third = place(HorseArcher, player, 3, 2);

    order(third, 'Pillage', 3, 2);
    expect(made(game, at(3, 2))).to.eql([]);
    expect(orders(third, 3, 2)).not.to.include('Pillage');
    expect(orders(place(Workers, player, 3, 2), 3, 2)).not.to.include(
      'Pillage'
    );
  });

  it('should be no rest', async (): Promise<void> => {
    const { claim, found, make, nextTurn, order, place, player, rival } =
        await play(),
      rider = place(HorseArcher, player, 3, 2),
      idle = place(HorseArcher, player, 3, 2);

    claim(found(rival, 5, 5), [3, 2]);
    make(Town, [3, 2]);
    nextTurn();
    [rider, idle].forEach((unit) => unit.setDamage(40));
    order(rider, 'Pillage', 3, 2);
    nextTurn();
    expect(rider.damage()).to.equal(40);
    expect(idle.damage()).to.be.lessThan(40);
  });

  it('should leave our own roads, and those at peace with us, alone', async (): Promise<void> => {
    const { claim, found, game, make, orders, place, player, rival } =
        await play(),
      rider = place(HorseArcher, player, 3, 2);

    const [ours, theirs] = [found(player, 2, 5), found(rival, 5, 5)];

    claim(ours, [3, 2]);
    claim(theirs, [4, 2]);
    make(Road, [3, 2], [4, 2]);
    expect(orders(rider, 3, 2)).not.to.include('Pillage');
    make(Farm, [3, 2], [4, 2]);
    expect(orders(rider, 3, 2)).to.include('Pillage');

    const other = place(HorseArcher, player, 4, 2);

    expect(orders(other, 4, 2)).to.include('Pillage');
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(orders(other, 4, 2)).not.to.include('Pillage');
  });
});

describe('workers', (): void => {
  it('should have an order for everything there is to build', (): void => {
    workerJobs.forEach(({ job, busy, build }) => {
      expect(job, build.key).to.be.a('function');
      expect(busy, build.key).to.be.a('function');
    });
    expect(new Set(workerJobs.map(({ job }) => job)).size).to.equal(
      workerJobs.length
    );
    expect(new Set(workerJobs.map(({ busy }) => busy)).size).to.equal(
      workerJobs.length
    );
  });

  it('should take as long as the job does, and less of it together', async (): Promise<void> => {
    const { at, claim, found, game, learn, nextTurn, order, place, player } =
        await play(),
      turns = (x: number, y: number, name: string, hands = 1): number => {
        Array(hands)
          .fill(0)
          .map(() => place(Workers, player, x, y))
          .forEach((unit) => order(unit, name, x, y));

        const before = made(game, at(x, y)).length;

        for (let turn = 1; turn < 30; turn++) {
          nextTurn();

          if (made(game, at(x, y)).length > before) {
            return turn;
          }
        }

        return Infinity;
      };

    learn(player, 'Agriculture', 'TheWheel', 'Pottery', 'BronzeWorking');
    claim(found(player, 3, 3), [2, 2], [3, 2], [4, 2], [2, 4]);
    // A road is two turns' work, and a Cottage four: the one it begins on is the first.
    expect(turns(2, 2, 'BuildRoad')).to.equal(2);
    expect(turns(3, 2, 'BuildCottage')).to.equal(4);
    expect(turns(4, 2, 'BuildCottage', 2)).to.equal(2);

    // And three more where it has to be cleared first.
    game.terrainFeatures.register(new Forest(at(2, 4).terrain()));
    expect(turns(2, 4, 'BuildCottage')).to.equal(7);
    expect(game.terrainFeatures.getByTerrain(at(2, 4).terrain())).to.eql([]);
  });

  it('should clear woods, once it’s known how, where it’s theirs or nobody’s', async (): Promise<void> => {
    const {
        at,
        claim,
        found,
        game,
        learn,
        nextTurn,
        order,
        orders,
        place,
        player,
        rival,
      } = await play(),
      workers = place(Workers, player, 2, 2);

    game.terrainFeatures.register(
      new Forest(at(2, 2).terrain()),
      new Forest(at(5, 2).terrain())
    );
    expect(orders(workers, 2, 2)).not.to.include('RemoveForest');
    learn(player, 'BronzeWorking');
    expect(orders(workers, 2, 2)).not.to.include('RemoveJungle');
    order(workers, 'RemoveForest', 2, 2);
    nextTurn();
    nextTurn();
    expect(game.terrainFeatures.getByTerrain(at(2, 2).terrain())).lengthOf(1);
    nextTurn();
    expect(game.terrainFeatures.getByTerrain(at(2, 2).terrain())).to.eql([]);

    claim(found(rival, 5, 5), [5, 2]);

    const abroad = place(Workers, player, 5, 2);

    expect(orders(abroad, 5, 2)).to.include('RemoveForest');
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(orders(abroad, 5, 2)).not.to.include('RemoveForest');
    expect(orders(place(Warrior, player, 2, 4), 2, 4)).not.to.include(
      'BuildRoad'
    );
  });
});

describe('a job', (): void => {
  it('should be left once it couldn’t be begun', async (): Promise<void> => {
    const {
      at,
      claim,
      found,
      game,
      learn,
      make,
      nextTurn,
      order,
      place,
      player,
      rival,
    } = await play();

    learn(
      player,
      'BronzeWorking',
      'TheWheel',
      'Railroad',
      'Machinery',
      'ReplaceableParts'
    );

    const [ours, theirs] = [found(player, 5, 5), found(rival, 6, 2)];

    claim(ours, [2, 2], [2, 3]);
    claim(theirs, [5, 2]);
    game.terrainFeatures.register(
      new Forest(at(2, 2).terrain()),
      new Forest(at(5, 2).terrain())
    );

    const miller = place(Workers, player, 2, 2),
      roadmaker = place(Workers, player, 2, 3),
      abroad = place(Workers, player, 5, 2);

    order(miller, 'BuildLumbermill', 2, 2);
    order(roadmaker, 'BuildRoad', 2, 3);
    order(abroad, 'RemoveForest', 5, 2);
    nextTurn();
    expect(miller.busy()).not.to.equal(null);
    game.rules.process(FeatureCleared, at(2, 2), 'Forest', null);
    make(Railroad, [2, 3]);
    game.interactions.register(new Peace(player, rival, game.rules));
    for (let turn = 0; turn < 12; turn++) {
      nextTurn();
    }

    expect([miller, roadmaker, abroad].map((unit) => unit.busy())).to.eql([
      null,
      null,
      null,
    ]);
    expect(made(game, at(2, 2))).to.eql([]);
    expect(made(game, at(2, 3))).to.eql(['Railroad']);
    expect(game.terrainFeatures.getByTerrain(at(5, 2).terrain())).lengthOf(1);
    expect(game.pendingEffects.entries()).lengthOf(0);
  });
});

describe('work on a job', (): void => {
  // A Cottage is four turns' work.
  const cottage = async () => {
    const played = await play(),
      { claim, found, game, learn, nextTurn, order, place, player } = played;

    learn(player, 'TheWheel', 'Pottery', 'Agriculture');
    claim(found(player, 3, 3), [2, 2]);

    return {
      ...played,
      worker: () => place(Workers, player, 2, 2),
      begin: (unit: Unit) => order(unit, 'BuildCottage', 2, 2),
      endsIn: (unit: Unit): number =>
        Number(
          game.pendingEffects.getByTarget(unit).pop()?.data().endTurn ?? NaN
        ) - game.turn.value(),
      turnsLeft: (each: (turn: number) => void = () => {}): number => {
        for (let turn = 1; turn < 12; turn++) {
          nextTurn();

          if (made(game, played.at(2, 2)).length > 0) {
            return turn;
          }

          each(turn);
        }

        return Infinity;
      },
    };
  };

  it('should go on, when it’s ordered again', async (): Promise<void> => {
    for (const again of [
      (turn: number) => turn === 1,
      (turn: number) => turn === 2,
      () => true,
    ]) {
      const { begin, turnsLeft, worker } = await cottage(),
        unit = worker();

      begin(unit);
      expect(
        turnsLeft((turn) => {
          if (again(turn)) {
            unit.activate();
            begin(unit);
          }
        })
      ).to.equal(4);
    }
  });

  it('should be told of as it will be, to everybody at it', async (): Promise<void> => {
    for (const [joins, done] of [
      [0, 2],
      [1, 3],
      [2, 3],
    ]) {
      const { begin, endsIn, nextTurn, turnsLeft, worker } = await cottage(),
        workers = [worker(), worker()];

      begin(workers[0]);
      expect(endsIn(workers[0])).to.equal(4);

      for (let turn = 0; turn < joins; turn++) {
        nextTurn();
      }

      begin(workers[1]);
      expect(workers.map(endsIn)).to.eql([done - joins, done - joins]);
      expect(turnsLeft()).to.equal(done - joins);
    }
  });
});

describe('two jobs done on a turn', (): void => {
  it('should each be done only if it still could be', async (): Promise<void> => {
    const { at, claim, found, game, learn, nextTurn, order, place, player } =
      await play();

    learn(player, 'BronzeWorking', 'ReplaceableParts');
    claim(found(player, 5, 5), [2, 2]);
    game.terrainFeatures.register(new Forest(at(2, 2).terrain()));

    const millers = [0, 1].map(() => place(Workers, player, 2, 2)),
      feller = place(Workers, player, 2, 2);

    order(feller, 'RemoveForest', 2, 2);
    millers.forEach((unit) => order(unit, 'BuildLumbermill', 2, 2));
    for (let turn = 0; turn < 8; turn++) {
      nextTurn();
    }

    expect(
      made(game, at(2, 2)).length +
        game.terrainFeatures.getByTerrain(at(2, 2).terrain()).length
    ).not.to.equal(1);
    expect([...millers, feller].every((unit) => unit.busy() === null)).to.equal(
      true
    );
  });
});

describe('a lumbermill', (): void => {
  it('should go with the woods it’s in', async (): Promise<void> => {
    const { at, game, make } = await play();

    game.terrainFeatures.register(new Forest(at(2, 2).terrain()));
    make(Lumbermill, [2, 2]);
    make(Road, [2, 2]);
    game.rules.process(FeatureCleared, at(2, 2), 'Forest', null);
    expect(made(game, at(2, 2))).to.eql(['Road']);
  });
});

describe('boats', (): void => {
  it('should be used up by what they build, at once', async (): Promise<void> => {
    const { at, claim, found, game, learn, order, place, player } =
        await play(),
      boat = place(WorkBoat, player, 8, 2);

    claim(found(player, 7, 3), [8, 2]);
    learn(player, 'Fishing');
    game.terrainFeatures.register(new Fish(at(8, 2).terrain()));
    order(boat, 'BuildFishingBoats', 8, 2);
    expect(made(game, at(8, 2))).to.eql(['FishingBoats']);
    expect(boat.destroyed()).to.equal(true);
  });
});

describe('roads to a place', (): void => {
  it('should be built by workers who know how', async (): Promise<void> => {
    const { learn, orders, place, player } = await play(),
      workers = place(Workers, player, 1, 2);

    expect(orders(workers, 4, 2)).not.to.include('RoadTo');
    learn(player, 'TheWheel');
    expect(orders(workers, 4, 2)).to.include('RoadTo');
    expect(orders(workers, 4, 2)).not.to.include('RailroadTo');
    expect(orders(place(Warrior, player, 1, 2), 4, 2)).not.to.include('RoadTo');
  });
});
