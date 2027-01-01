import '../index';
import {
  AttackSubmarine,
  Battleship,
  Destroyer,
  Spy,
  StealthDestroyer,
  Submarine,
  Tank,
  Transport,
  Warrior,
  WorkBoat,
  Workers,
} from '../unit/Units';
import City from '@civ-clone/core-city/City';
import { Coast, Grassland } from '../world/Terrains';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Unit from '@civ-clone/core-unit/Unit';
import { Sleep } from '../unit/Actions';
import { expect } from 'chai';
import { playerRules } from '@civ-clone/base-player/lib/playerRules';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { play as playOn } from './lib/play';

const play = async () => {
  const played = await playOn(1, (x) =>
      x < 4 ? new Grassland() : new Coast()
    ),
    { at, game, player } = played;

  return {
    ...played,
    sees: (unit: Unit): boolean => isSeenBy(unit, player, game.rules),
    /** What `unit` may do to a tile, of those it can with all its moves. */
    orders: (unit: Unit, x: number, y: number): string[] => {
      unit.moves().set(unit.movement().value());

      return unit.actions(at(x, y)).map(({ constructor }) => constructor.name);
    },
    order: (unit: Unit, name: string, x: number, y: number): void => {
      unit.moves().set(unit.movement().value());
      unit.action(
        unit
          .actions(at(x, y))
          .find(({ constructor }) => constructor.name === name)!
      );
    },
  };
};

describe('who is seen', (): void => {
  it('should be each kind of ship only by what looks for its kind', async (): Promise<void> => {
    const { place, player, rival, sees } = await play(),
      sub = place(Submarine, rival, 5, 2),
      stealth = place(StealthDestroyer, rival, 5, 2),
      battleship = place(Battleship, rival, 5, 2),
      seen = (): boolean[] => [sub, stealth, battleship].map(sees);

    place(Battleship, player, 5, 3);
    expect(seen()).to.eql([false, false, true]);

    const destroyer = place(Destroyer, player, 5, 3);

    expect(seen()).to.eql([true, false, true]);
    destroyer.destroy();
    place(StealthDestroyer, player, 5, 3);
    expect(seen()).to.eql([false, true, true]);
  });

  it('should be a submarine in port no more than at sea, and a spy nowhere', async (): Promise<void> => {
    const { game, place, player, rival, sees, at } = await play();

    game.cities.register(new City(rival, at(3, 2), 'City', game.rules));

    const ships = [Submarine, AttackSubmarine].map((Type) =>
        place(Type, rival, 3, 2)
      ),
      spy = place(Spy, rival, 2, 2);

    place(Warrior, player, 2, 2);
    expect([...ships, spy].map(sees)).to.eql([false, false, false]);
    place(Destroyer, player, 4, 2);
    expect([...ships, spy].map(sees)).to.eql([true, true, false]);
  });

  it('should be nobody aboard a ship', async (): Promise<void> => {
    const { place, rival, sees } = await play(),
      ship = place(Transport, rival, 5, 2) as unknown as NavalTransport,
      tank = place(Tank, rival, 5, 2);

    expect(sees(tank)).to.equal(true);
    ship.stow(tank, tank.tile());
    expect([ship as unknown as Unit, tank].map(sees)).to.eql([true, false]);
  });
});

describe('those nobody sees', (): void => {
  it('should be in nobody’s way, nor be attacked or given away', async (): Promise<void> => {
    const { at, order, orders, place, player, rival } = await play(),
      battleship = place(Battleship, player, 5, 3),
      sub = place(Submarine, rival, 5, 2),
      spy = place(Spy, rival, 2, 2),
      warrior = place(Warrior, player, 2, 3);

    expect(orders(battleship, 5, 2)).to.include('Move');
    expect(orders(battleship, 5, 2)).not.to.include('Attack');
    order(battleship, 'Move', 5, 2);
    order(warrior, 'Move', 2, 2);
    expect([
      battleship.tile() === at(5, 2),
      warrior.tile() === at(2, 2),
      sub.destroyed(),
      spy.destroyed(),
    ]).to.eql([true, true, false, false]);
    // And it can leave.
    expect(orders(sub, 5, 1)).to.include('Move');
  });

  it('should be out of a battle beside them', async (): Promise<void> => {
    const { order, place, player, rival } = await play(),
      sub = place(Submarine, rival, 5, 2),
      ship = place(Transport, rival, 5, 2),
      battleship = place(Battleship, player, 5, 3);

    order(battleship, 'Attack', 5, 2);
    expect([ship.destroyed(), sub.destroyed(), sub.damage()]).to.eql([
      true,
      false,
      0,
    ]);
    expect(battleship.tile() === sub.tile()).to.equal(true);

    // Once it's found it can be fought.
    place(Destroyer, player, 4, 3);
    expect(
      place(Battleship, player, 5, 1)
        .actions(sub.tile())
        .map(({ constructor }) => constructor.name)
    ).to.include('Attack');
  });

  it('should be lost with the city they’re in, but for spies', async (): Promise<void> => {
    const { at, game, order, place, player, rival } = await play(),
      city = new City(rival, at(3, 2), 'City', game.rules),
      sub = place(Submarine, rival, 3, 2),
      spy = place(Spy, rival, 3, 2),
      workers = place(Workers, rival, 3, 2);

    game.cities.register(city);

    for (let people = 1; people < 3; people++) {
      game.cityGrowth.getByCity(city).grow();
    }

    order(place(Tank, player, 2, 2), 'CaptureCity', 3, 2);
    expect(city.player() === player).to.equal(true);
    expect([sub, spy, workers].map((unit) => unit.destroyed())).to.eql([
      true,
      false,
      true,
    ]);
  });

  it('should be lost with their ship as its port is taken, soldiers too', async (): Promise<void> => {
    const { at, game, order, orders, place, player, rival } = await play(),
      city = new City(rival, at(3, 2), 'City', game.rules),
      ship = place(Transport, rival, 3, 2) as unknown as NavalTransport,
      passengers = [Tank, Workers].map((Type) => place(Type, rival, 3, 2)),
      hauls: { captured: string[]; destroyed: string[] }[] = [];

    game.cities.register(city);
    game.cityGrowth.getByCity(city).grow();
    game.cityGrowth.getByCity(city).grow();
    passengers.forEach((unit) => ship.stow(unit, unit.tile()));
    game.engine.on('units:captured', (by: Unit, haul: any) => hauls.push(haul));

    order(place(Tank, player, 2, 2), 'CaptureCity', 3, 2);
    expect(city.player() === player).to.equal(true);
    expect(passengers.map((unit) => unit.destroyed())).to.eql([true, true]);
    expect(
      hauls.map(({ captured, destroyed }) => [captured, destroyed])
    ).to.eql([[[], ['Transport', 'Tank', 'Workers']]]);
    expect(orders(place(Tank, player, 2, 3), 3, 2)).to.include('Move');
  });

  it('should leave those asleep in port to guard it as a ship comes in', async (): Promise<void> => {
    const { at, game, order, orders, place, player, rival } = await play(),
      city = new City(rival, at(3, 2), 'City', game.rules),
      guard = place(Tank, rival, 3, 2),
      ship = place(Transport, rival, 4, 2);

    game.cities.register(city);
    guard.action(new Sleep(guard.tile(), guard.tile(), guard, game.rules));
    order(ship, 'Move', 3, 2);
    expect(ship.tile() === city.tile()).to.equal(true);
    expect(game.transports.hasUnit(guard)).to.equal(false);
    expect(orders(place(Tank, player, 2, 2), 3, 2)).not.to.include(
      'CaptureCity'
    );

    order(ship, 'Move', 4, 2);
    expect(guard.tile() === city.tile()).to.equal(true);
  });

  it('should each be lost once, though it’s the end of their player', async (): Promise<void> => {
    const { at, game, order, place, player, rival } = await play(),
      city = new City(rival, at(3, 2), 'City', game.rules),
      ship = place(Transport, rival, 3, 2) as unknown as NavalTransport,
      passengers = [Tank, Tank].map((Type) => place(Type, rival, 3, 2)),
      lost: string[] = [],
      hauls: { captured: string[]; destroyed: string[] }[] = [];

    place(Workers, rival, 3, 2);
    game.rules.register(...playerRules('test', game));
    game.cities.register(city);
    game.cityGrowth.getByCity(city).grow();
    game.cityGrowth.getByCity(city).grow();
    passengers.forEach((unit) => ship.stow(unit, unit.tile()));
    game.engine.on('unit:destroyed', (unit: Unit) =>
      lost.push(unit.sourceClass().name)
    );
    game.engine.on('units:captured', (by: Unit, haul: any) => hauls.push(haul));

    order(place(Tank, player, 2, 2), 'CaptureCity', 3, 2);
    expect(lost.sort()).to.eql(['Tank', 'Tank', 'Transport', 'Workers']);
    expect(
      hauls.map(({ captured, destroyed }) => [captured, destroyed])
    ).to.eql([[['Workers'], ['Transport', 'Tank', 'Tank']]]);
  });

  it('should be no help to those found with them, who are walked in on', async (): Promise<void> => {
    const { at, order, place, player, rival } = await play(),
      sub = place(Submarine, rival, 5, 2),
      boat = place(WorkBoat, rival, 5, 2),
      battleship = place(Battleship, player, 5, 3);

    order(battleship, 'Attack', 5, 2);
    expect([
      boat.destroyed(),
      sub.destroyed(),
      battleship.damage(),
      battleship.tile() === at(5, 2),
    ]).to.eql([true, false, 0, true]);
  });
});
