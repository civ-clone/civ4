import {
  Archer,
  Axeman,
  Catapult,
  Galley,
  Gunship,
  HorseArcher,
  Infantry,
  Longbowman,
  Scout,
  Settlers,
  Spearman,
  Swordman,
  Warrior,
  Workers,
} from '../unit/Units';
import { BombardCity } from '../unit/BombardCity';
import { CityWalls } from '../buildings/Buildings';
import { Hill } from '../world/TerrainFeatures';
import { assaultOdds } from '../computer-player/lib/assault';
import { chanceAgainst } from '../computer-player/lib/odds';
import { Grassland, Mountains, Ocean } from '../world/Terrains';
import City from '@civ-clone/core-city/City';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import UnitsWanted from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import Unit from '@civ-clone/core-unit/Unit';
import goesOn from '@civ-clone/base-unit-action-goto/Rules/Player/turn-start';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { areEnemies } from '../diplomacy/lib/enemies';
import { cityDefence } from '../culture/lib/defence';
import { expect } from 'chai';
import { holderOf, tileOwners } from '@civ-clone/core-territory/TileOwner';
import { plan } from '../diplomacy/lib/wars';
import { play as shared } from './lib/play';
import { register as registerDiplomacy } from '../diplomacy/registerRules';
import { register } from '../computer-player/registerRules';
import {
  FAIR_CHANCE,
  FEWEST,
  GATHERING,
  LINGER,
  REST,
  canGo,
  siegeOf,
  soldiersOf,
  soldiersWanted,
} from '../computer-player/lib/sieges';

/** A city of each of theirs on the one land, a Warrior in `player`'s, and the two at war. */
const play = async (
  seed = 1,
  terrain?: Parameters<typeof shared>[1],
  size?: Parameters<typeof shared>[2],
  [from, to]: [[number, number], [number, number]] = [
    [1, 3],
    [5, 3],
  ]
) => {
  const played = await shared(seed, terrain, size),
    { found, game, place, player, rival } = played;

  register(game);
  game.rules.register(...goesOn(game.strategyNotes, game.units, game.rules));
  game.interactions.register(new Contact(player, rival, game.rules));

  const home = found(player, ...from),
    theirs = found(rival, ...to);

  place(Warrior, player, ...from);

  return {
    ...played,
    home,
    theirs,
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
    },
    /** A turn of `by`'s as it is in a game: those on their way somewhere go on, and nobody busy is asked. */
    pass: async (by: Player = player): Promise<void> => {
      const idle = (unit: Unit): boolean =>
        !unit.destroyed() && unit.busy() === null;

      for (const unit of game.units.getByPlayer(by)) {
        unit.moves().set(unit.movement(), 'test');

        if (idle(unit)) {
          unit.setActive(true);
        }
      }

      game.rules.process(TurnStart, by);

      for (const unit of game.units.getByPlayer(by)) {
        for (let i = 0; i < 8 && idle(unit) && unit.active(); i++) {
          await game.strategies.attempt(new PlayerAction(by, unit));
        }
      }

      game.turn.increment();
    },
    /** A turn of `by`'s: each of its units is seen to until it's done. */
    march: async (by: Player = player): Promise<void> => {
      for (const unit of game.units.getByPlayer(by)) {
        unit.setBusy();
        unit.setActive(true);
        unit.moves().set(unit.movement(), 'test');
      }

      for (const unit of game.units.getByPlayer(by)) {
        for (let i = 0; i < 5 && !unit.destroyed() && unit.active(); i++) {
          await game.strategies.attempt(new PlayerAction(by, unit));
        }
      }

      game.turn.increment();
    },
  };
};

const where = (unit: Unit): string => `${unit.tile().x()},${unit.tile().y()}`;

describe('sieges', (): void => {
  it('should wait until there are enough, and then go together', async (): Promise<void> => {
    const { home, luck, march, place, player, rival, theirs } = await play(),
      swordsmen = [place(Swordman, player, 1, 3)];

    place(Archer, rival, 5, 3);
    luck(0.999);

    for (let turn = 0; turn < 4; turn++) {
      await march();
    }

    // One by itself would be turned back, or lost.
    expect(where(swordsmen[0])).to.equal('1,3');

    swordsmen.push(
      place(Swordman, player, 1, 3),
      place(Swordman, player, 1, 3)
    );
    await march();
    await march();
    expect(new Set(swordsmen.map(where)).size).to.equal(1);
    expect(where(swordsmen[0])).not.to.equal('1,3');

    for (let turn = 0; turn < 6 && theirs.player() === rival; turn++) {
      await march();
    }

    expect(theirs.player() === player || theirs.destroyed()).to.equal(true);
    expect(home.player() === player).to.equal(true);
  });

  it('should gather for a war that is only planned, and go once it begins', async (): Promise<void> => {
    const { game, march, place, player, rival, theirs } = await play(),
      peace = new Peace(player, rival, game.rules);

    game.interactions.register(peace);
    place(Warrior, rival, 5, 3);

    const swordsmen = [1, 2, 3].map(() => place(Swordman, player, 2, 2));

    // At peace, with nothing in mind.
    expect(siegeOf(player, game)).to.equal(null);
    expect(soldiersWanted(player, game)).to.equal(0);

    plan(player, rival, 'total', game);
    game.turn.increment();
    expect(siegeOf(player, game)!.target === theirs).to.equal(true);
    await march();
    await march();
    expect(swordsmen.map(where)).to.eql(['1,3', '1,3', '1,3']);
    await march();
    expect(swordsmen.map(where)).to.eql(['1,3', '1,3', '1,3']);

    game.interactions.unregister(peace);
    await march();
    expect(swordsmen.every((unit) => where(unit) !== '1,3')).to.equal(true);
  });

  it('should leave somebody to hold the city they go from', async (): Promise<void> => {
    const { at, game, march, place, player, rival } = await play(),
      guards = game.units.getByTile(at(1, 3)),
      swordsmen = [1, 2, 3].map(() => place(Swordman, player, 1, 3));

    place(Warrior, rival, 5, 3);
    await march();
    expect(guards.map(where)).to.eql(['1,3']);
    expect(swordsmen.some((unit) => where(unit) === '1,3')).to.equal(false);

    // With nobody else there, one of them does.
    guards[0].destroy();
    game.units
      .getByPlayer(player)
      .forEach((unit) => expect(canGo(unit, game)).to.equal(true));
    swordsmen.forEach((unit) => unit.destroy());

    const last = place(Swordman, player, 1, 3);

    expect(canGo(last, game)).to.equal(false);
    place(Archer, player, 1, 3);
    expect(canGo(last, game)).to.equal(true);
  });

  it('should go back for more when they are too few once there', async (): Promise<void> => {
    const { game, march, place, player, rival } = await play(),
      swordsmen = [1, 2, 3].map(() => place(Swordman, player, 1, 3));

    place(Warrior, rival, 5, 3);
    await march();
    await march();
    await march();

    const siege = siegeOf(player, game)!;

    expect(siege.outside === null).to.equal(false);

    // Whoever holds it has been joined by others.
    for (let i = 0; i < 9; i++) {
      place(Archer, rival, 5, 3);
    }

    for (let turn = 0; turn < LINGER * 2 + 4; turn++) {
      await march();
    }

    expect(siegeOf(player, game)!.outside).to.equal(null);
    expect(swordsmen.every((unit) => !unit.destroyed())).to.equal(true);
  });

  it("should take the Barbarians' cities too, and build for it", async (): Promise<void> => {
    const { barbarians, found, game, home, player, rival, theirs } =
      await play();

    game.interactions.register(new Peace(player, rival, game.rules));
    expect(siegeOf(player, game)).to.equal(null);

    const camp = found(barbarians, 3, 5);

    game.turn.increment();
    expect(siegeOf(player, game)!.target === camp).to.equal(true);
    expect(siegeOf(player, game)!.camp === home).to.equal(true);
    expect(soldiersWanted(player, game)).to.equal(FEWEST);
    expect(theirs.player() === rival).to.equal(true);
    expect(soldiersOf(player, game)).to.equal(0);

    // A city that's been taken is no longer one to go for.
    game.turn.increment();
    camp.destroy();
    expect(siegeOf(player, game)).to.equal(null);
  });

  it('should bring the walls down before they fall on who is behind them', async (): Promise<void> => {
    const { game, luck, march, place, player, rival, theirs } = await play(),
      catapults = [1, 2, 3, 4].map(() => place(Catapult, player, 1, 3)),
      left: number[] = [];

    game.engine.on('city:bombarded', (city, unit, defence) =>
      left.push(defence as number)
    );

    new CityWalls(theirs, game.rules);
    place(Archer, rival, 5, 3);
    luck(0.999);
    place(Swordman, player, 1, 3);
    place(Swordman, player, 1, 3);

    for (let turn = 0; turn < 20 && theirs.player() === rival; turn++) {
      await march();

      if (theirs.destroyed()) {
        break;
      }
    }

    expect(theirs.player() === player || theirs.destroyed()).to.equal(true);
    // Four a shot, until there's too little left to matter.
    expect(left).to.eql([...left].sort((a, b) => b - a));
    expect(left[0]).to.equal(46);
    expect(left[left.length - 1]).to.be.at.most(10);
    expect(catapults.some((unit) => !unit.destroyed())).to.equal(true);
  });
});

describe('what a siege leaves alone', (): void => {
  it('should fall on nobody it is at peace with', async (): Promise<void> => {
    const { found, game, barbarians, luck, march, place, player, rival } =
      await play();

    registerDiplomacy(game);
    game.interactions.register(new Peace(player, rival, game.rules));
    found(barbarians, 5, 5);

    const swordsman = place(Swordman, player, 2, 1),
      bystanders = [place(Warrior, rival, 3, 1), place(Scout, rival, 2, 0)];

    luck(0.999);
    await march();
    expect(siegeOf(player, game)!.target.player() === barbarians).to.equal(
      true
    );
    expect(bystanders.some((unit) => unit.destroyed())).to.equal(false);
    expect(swordsman.destroyed()).to.equal(false);
    expect(areEnemies(player, rival, game)).to.equal(false);

    // A Barbarian there is fair game.
    const raider = place(Warrior, barbarians, 1, 2);

    for (let turn = 0; turn < 3; turn++) {
      await march();
    }

    expect(raider.destroyed()).to.equal(true);
  });

  it('should take a city with only a ship in port', async (): Promise<void> => {
    const { luck, march, place, player, rival, theirs } = await play(1, (x) =>
      x === 6 ? new Ocean() : new Grassland()
    );

    place(Galley, rival, 5, 3);
    [1, 2, 3].forEach(() => place(Swordman, player, 1, 3));
    luck(0.999);

    for (let turn = 0; turn < 12 && theirs.player() === rival; turn++) {
      await march();
    }

    expect(theirs.player() === player || theirs.destroyed()).to.equal(true);
  });

  it('should go for nothing it cannot walk to', async (): Promise<void> => {
    const { found, game, player, barbarians } = await play(1, (x) =>
      x === 3 ? new Mountains() : x === 8 ? new Ocean() : new Grassland()
    );

    expect(siegeOf(player, game)).to.equal(null);

    const near = found(barbarians, 1, 6);

    game.turn.increment();
    expect(siegeOf(player, game)!.target === near).to.equal(true);
  });

  it('should find another place to gather when theirs is taken', async (): Promise<void> => {
    const { game, march, place, player, rival } = await play();

    [1, 2, 3].forEach(() => place(Swordman, player, 1, 3));
    place(Warrior, rival, 5, 3);
    await march();

    const before = siegeOf(player, game)!.outside!;

    [1, 2, 3].forEach(() => place(Infantry, rival, before.x(), before.y()));
    await march();

    const { outside } = siegeOf(player, game)!;

    expect(outside === null || outside === before).to.equal(false);
  });

  it('should give up in the end with siege engines too, and try another city', async (): Promise<void> => {
    const { found, game, march, place, player, rival, theirs } = await play();

    place(Catapult, player, 1, 3);
    [1, 2, 3, 4].forEach(() => place(Swordman, player, 1, 3));
    new CityWalls(theirs, game.rules);
    place(Warrior, rival, 5, 3);
    await march();
    await march();
    expect(siegeOf(player, game)!.target === theirs).to.equal(true);

    for (let i = 0; i < 12; i++) {
      place(Longbowman, rival, 5, 3);
    }

    const other = found(rival, 5, 6);

    for (
      let turn = 0;
      turn < 45 && siegeOf(player, game)?.target === theirs;
      turn++
    ) {
      game.rules.process(TurnStart, rival);
      await march();
    }

    expect(siegeOf(player, game)?.target === other).to.equal(true);
  });
});

describe('a siege a long way off', (): void => {
  const wide = { rows: 13, columns: 40 },
    grass = () => new Grassland();

  it('should see it through, however long they were on the way', async (): Promise<void> => {
    const { game, luck, pass, place, player, rival, theirs } = await play(
      1,
      grass,
      wide,
      [
        [2, 3],
        [16, 3],
      ]
    );

    new CityWalls(theirs, game.rules);
    place(Warrior, rival, 16, 3);
    [HorseArcher, Swordman, Swordman, Catapult, Catapult, Catapult].forEach(
      (UnitType) => place(UnitType, player, 2, 3)
    );
    luck(0.999);

    const shots: number[] = [];

    game.engine.on('city:bombarded', () => shots.push(game.turn.value()));

    let turns = 0;

    for (; turns < 30 && theirs.player() === rival; turns++) {
      await pass();
    }

    expect(theirs.player() === player || theirs.destroyed()).to.equal(true);
    expect(shots.length).to.be.above(3);
    // It's twelve tiles and more.
    expect(turns).to.be.above(12);
  });

  it('should go round by the way there is, and come up to the near side', async (): Promise<void> => {
    // A mountain down every other column, open at one end and then the other.
    const { luck, pass, place, player, rival, theirs } = await play(
      1,
      (x, y) =>
        y === 0 ||
        y === 12 ||
        x === 30 ||
        (x % 2 === 1 && x < 10 && y !== (x % 4 === 1 ? 7 : 1))
          ? new Mountains()
          : new Grassland(),
      wide,
      [
        [2, 3],
        [10, 3],
      ]
    );

    place(Archer, rival, 10, 3);
    [1, 2, 3, 4].forEach(() => place(Swordman, player, 2, 3));
    luck(0.999);

    for (let turn = 0; turn < 50 && theirs.player() === rival; turn++) {
      await pass();
    }

    expect(theirs.player() === player || theirs.destroyed()).to.equal(true);
  });

  it('should rest before it tries a way again that somebody at peace is in', async (): Promise<void> => {
    const { barbarians, found, game, pass, place, player, rival } = await play(
        1,
        (x, y) =>
          (x === 5 && y !== 3) || x === 30 ? new Mountains() : new Grassland(),
        wide,
        [
          [2, 3],
          [15, 9],
        ]
      ),
      out: number[] = [];

    registerDiplomacy(game);
    game.interactions.register(new Peace(player, rival, game.rules));
    found(barbarians, 8, 3);
    place(Warrior, rival, 5, 3);
    [1, 2, 3].forEach(() => place(Swordman, player, 2, 3));

    for (let turn = 0; turn < 50; turn++) {
      await pass();

      if (siegeOf(player, game)!.outside !== null) {
        out.push(turn);
      }
    }

    const back = out.findIndex((turn, index) => turn - out[index - 1] > 1);

    expect(back).to.be.above(0);
    expect(out[back] - out[back - 1]).to.be.at.least(REST);
    expect(areEnemies(player, rival, game)).to.equal(false);
  });

  it('should go for the city that is nearest to walk to, and none too far', async (): Promise<void> => {
    // The one over the mountains is four tiles off, and many more to walk.
    const { found, game, player, rival, theirs } = await play(
        1,
        (x, y) =>
          x === 45 || (x === 4 && y < 12) ? new Mountains() : new Grassland(),
        { rows: 13, columns: 50 },
        [
          [2, 3],
          [6, 3],
        ]
      ),
      near = found(rival, 2, 9);

    expect(siegeOf(player, game)!.target === near).to.equal(true);
    near.destroy();
    game.turn.increment();
    expect(siegeOf(player, game)!.target === theirs).to.equal(true);
    theirs.destroy();
    found(rival, 42, 3);
    game.turn.increment();
    expect(siegeOf(player, game)).to.equal(null);
  });

  it("should go through nobody else's land unless they let it", async (): Promise<void> => {
    const { at, barbarians, found, game, player, rival } = await play(
        1,
        (x) => (x === 30 ? new Mountains() : new Grassland()),
        wide,
        [
          [2, 3],
          [8, 3],
        ]
      ),
      camp = found(barbarians, 14, 3),
      peace = new Peace(player, rival, game.rules),
      theirs = game.cities.getByTile(at(8, 3))!;

    game.interactions.register(peace);

    for (let y = 0; y < 13; y++) {
      if (holderOf(at(8, y)) === null) {
        game.extension(tileOwners).claim(at(8, y), theirs);
      }
    }

    expect(siegeOf(player, game)).to.equal(null);
    expect(camp.destroyed()).to.equal(false);

    // At war with them, it's the nearer that's in the way.
    game.interactions.unregister(peace);
    game.turn.increment();
    expect(siegeOf(player, game)!.target === theirs).to.equal(true);
  });

  it('should turn back soon when none of them gets any further', async (): Promise<void> => {
    const { barbarians, found, game, pass, place, player, rival } = await play(
      1,
      (x, y) =>
        (x === 5 && y !== 3) || x === 30 ? new Mountains() : new Grassland(),
      wide,
      [
        [2, 3],
        [15, 9],
      ]
    );

    game.interactions.register(new Peace(player, rival, game.rules));
    found(barbarians, 24, 3);
    place(Warrior, rival, 5, 3);
    [1, 2, 3].forEach(() => place(Swordman, player, 2, 3));

    let out = 0;

    for (let turn = 0; turn < 20; turn++) {
      await pass();
      out += siegeOf(player, game)?.outside ? 1 : 0;
    }

    // Twenty tiles off, or they'd have waited for fifty turns.
    expect(out).to.be.above(0);
    expect(out).to.be.at.most(LINGER + 4);
  });

  it('should want none of a city they could not walk there from', async (): Promise<void> => {
    const { found, game, player } = await play(
        1,
        (x) => (x === 8 || x === 30 ? new Mountains() : new Grassland()),
        wide
      ),
      beyond = found(player, 11, 3),
      wanted = (city: City): boolean =>
        game.rules
          .process(UnitsWanted, city, [{ cost: 10, unit: Swordman }] as any)
          .some((want) => want?.unit === Swordman && want.wanted === FEWEST);

    game.turn.increment();
    expect(
      wanted(game.cities.getByTile(siegeOf(player, game)!.camp.tile())!)
    ).to.equal(true);
    expect(wanted(beyond)).to.equal(false);
  });
});

describe('an army at the gates', (): void => {
  const wide = { rows: 13, columns: 40 },
    grass = () => new Grassland(),
    /** One city of each, five tiles apart, and who's in them. */
    face = async (
      ours: (typeof Unit)[],
      others: (typeof Unit)[],
      to: [number, number] = [7, 3]
    ) => {
      const played = await play(1, grass, wide, [[2, 3], to]),
        { game, pass, place, player, rival, theirs } = played,
        army = ours.map((UnitType) => place(UnitType, player, 2, 3)),
        garrison = others.map((UnitType) => place(UnitType, rival, ...to));

      return {
        ...played,
        army,
        garrison,
        isTaken: (): boolean =>
          theirs.destroyed() || theirs.player() === player,
        /** A turn of both, so what's mended is. */
        round: async (): Promise<void> => {
          await pass();
          game.rules.process(TurnStart, rival);
        },
      };
    };

  [1, 2].forEach((engines) =>
    it(`should be no worse for ${engines} of its siege engines`, async (): Promise<void> => {
      const { game, garrison, isTaken, round, theirs } = await face(
        [
          ...Array.from({ length: 6 - engines }, () => HorseArcher),
          ...Array.from({ length: engines }, () => Catapult),
        ],
        [Archer, Archer, Archer, Archer]
      );

      new CityWalls(theirs, game.rules);

      for (let turn = 0; turn < 40 && !isTaken(); turn++) {
        await round();
      }

      expect(isTaken() || garrison.some((unit) => unit.destroyed())).to.equal(
        true
      );
    })
  );

  it('should be followed by nobody alone once it is lost', async (): Promise<void> => {
    const { army, game, luck, place, player, round } = await face(
        [Swordman, Swordman, Swordman, Swordman],
        [Archer, Archer]
      ),
      later: Unit[] = [];

    // Whoever attacks loses.
    luck(0);

    let alone = 0;

    for (let turn = 0; turn < 45; turn++) {
      if (army.every((unit) => unit.destroyed()) && turn % 4 === 0) {
        later.push(place(Swordman, player, 2, 3));
      }

      await round();

      const out = later.filter(
        (unit) =>
          !unit.destroyed() && game.cities.getByTile(unit.tile()) === null
      );

      if (out.length > 0 && out.length < FEWEST) {
        alone++;
      }
    }

    expect(later.length).to.be.above(5);
    expect(alone).to.equal(0);
  });

  it('should finish off the last who hold it, however few are left', async (): Promise<void> => {
    const { army, isTaken, luck, round, theirs } = await face(
      [Swordman, Swordman, Swordman],
      [Warrior]
    );

    for (
      let turn = 0;
      turn < 20 &&
      !army.every((unit) => unit.tile().isNeighbourOf(theirs.tile()));
      turn++
    ) {
      // None of them gets to fight before all are there.
      await round();

      if (isTaken()) {
        break;
      }

      if (
        army.filter((unit) => unit.tile().distanceFrom(theirs.tile()) < 3)
          .length === 3
      ) {
        army[0]!.destroy();
        break;
      }
    }

    expect(isTaken()).to.equal(false);
    luck(0.999);

    for (let turn = 0; turn < 4 && !isTaken(); turn++) {
      await round();
    }

    expect(isTaken()).to.equal(true);
  });

  it('should gather beside somebody harmless who is in its place', async (): Promise<void> => {
    const { game, isTaken, luck, place, player, rival, round } = await face(
      [Swordman, Swordman, Swordman],
      [Warrior]
    );

    luck(0.999);
    await round();

    const before = siegeOf(player, game)!.outside!;

    place(Workers, rival, before.x(), before.y());

    for (let turn = 0; turn < 10 && !isTaken(); turn++) {
      await round();
    }

    expect(isTaken()).to.equal(true);
  });

  it('should go on, whatever becomes of the city it set out from', async (): Promise<void> => {
    const { found, game, home, isTaken, luck, place, player, round } =
      await face([Swordman, Swordman, Swordman, Swordman], [Warrior], [14, 3]);

    found(player, 2, 9);
    place(Warrior, player, 2, 9);
    luck(0.999);

    for (let turn = 0; turn < 5; turn++) {
      await round();
    }

    expect(siegeOf(player, game)!.outside === null).to.equal(false);
    home.destroy();

    for (let turn = 0; turn < 12 && !isTaken(); turn++) {
      await round();
    }

    expect(isTaken()).to.equal(true);
  });

  it('should fall on it in the end, whoever is still coming', async (): Promise<void> => {
    const { garrison, isTaken, luck, place, player, rival, round } = await face(
      [Swordman, Swordman, Swordman, Swordman, Swordman, Swordman],
      [Archer, Archer, Archer, Archer]
    );

    luck(0.999);

    for (let turn = 0; turn < 40 && !isTaken(); turn++) {
      if (turn % 4 === 0) {
        place(Swordman, player, 2, 3);
      }

      if (turn % 12 === 0) {
        garrison.push(place(Archer, rival, 7, 3));
      }

      await round();
    }

    expect(isTaken() || garrison.some((unit) => unit.destroyed())).to.equal(
      true
    );
  });

  it('should not set out for what none of them could do', async (): Promise<void> => {
    const { army, round } = await face(
      Array.from({ length: 6 }, () => Swordman),
      [Infantry, Infantry, Infantry, Infantry]
    );

    for (let turn = 0; turn < 40; turn++) {
      await round();
      expect(
        army.every((unit) => unit.tile().x() === 2 && unit.tile().y() === 3)
      ).to.equal(true);
    }
  });
});

describe('how an assault is judged', (): void => {
  const grass = () => new Grassland(),
    wide = { rows: 13, columns: 40 },
    ways: [[number, number], [number, number]] = [
      [2, 3],
      [7, 3],
    ],
    isLost = (city: City, to: Player): boolean =>
      city.destroyed() || city.player() === to;

  it('should count what each wears down for the next, and fall on it all the same', async (): Promise<void> => {
    const { at, game, pass, place, player, rival, theirs } = await play(
      1,
      grass,
      wide,
      ways
    );

    game.terrainFeatures.register(new Hill(at(7, 3).terrain()));
    new CityWalls(theirs, game.rules);

    const archer = place(Archer, rival, 7, 3),
      army = Array.from({ length: 14 }, () => place(Swordman, player, 2, 3)),
      odds = (soldiers: Unit[]): number =>
        assaultOdds(soldiers, [archer], theirs, 0, game);

    // None has a fair chance by itself, and all of them are sure of it.
    expect(chanceAgainst(army[0], [archer], game)).to.be.below(FAIR_CHANCE);
    expect(odds(army.slice(0, 1))).to.be.below(FAIR_CHANCE);
    expect(odds(army)).to.equal(1);

    for (let turn = 0; turn < 15 && !isLost(theirs, player); turn++) {
      await pass();
    }

    expect(isLost(theirs, player)).to.equal(true);
    expect(army.filter((unit) => !unit.destroyed()).length).to.be.at.least(8);
  });

  it('should see what siege engines do, and take nothing of the luck of the game', async (): Promise<void> => {
    const { game, luck, place, player, rival, theirs } = await play(
        1,
        grass,
        wide,
        ways
      ),
      archers = [1, 2, 3].map(() => place(Archer, rival, 7, 3)),
      swordsmen = [1, 2, 3].map(() => place(Swordman, player, 6, 3)),
      catapults = [1, 2, 3].map(() => place(Catapult, player, 6, 3)),
      odds = (soldiers: Unit[], worn = 0): number =>
        assaultOdds(soldiers, archers, theirs, worn, game);

    new CityWalls(theirs, game.rules);
    expect(odds([...swordsmen, ...catapults])).to.be.above(
      odds(swordsmen) + 0.25
    );
    // They never finish anybody off.
    expect(odds(catapults)).to.equal(0);
    expect(odds(swordsmen, 1)).to.be.above(odds(swordsmen));

    luck(0);
    const before = odds(swordsmen);

    luck(0.999);
    expect(odds(swordsmen)).to.equal(before);
    expect(archers.every((unit) => unit.damage() === 0)).to.equal(true);
  });

  it('should leave what it is no match for, and take another city', async (): Promise<void> => {
    const { found, game, pass, place, player, rival, theirs } = await play(
        1,
        grass,
        wide,
        ways
      ),
      other = found(rival, 9, 9),
      army = [1, 2, 3, 4].map(() => place(Swordman, player, 2, 3));

    [1, 2, 3, 4].forEach(() => place(Infantry, rival, 7, 3));
    await pass();
    expect(siegeOf(player, game)!.target === theirs).to.equal(true);
    await pass();
    // More than it asked for at first, as these weren't enough.
    expect(soldiersWanted(player, game)).to.be.above(soldiersOf(player, game));

    for (
      let turn = 0;
      turn < GATHERING + 20 && !isLost(other, player);
      turn++
    ) {
      await pass();
    }

    expect(isLost(other, player)).to.equal(true);
    expect(theirs.player() === rival).to.equal(true);
    expect(army.some((unit) => unit.destroyed())).to.equal(false);
  });

  it('should train what brings walls down, and then those who go in', async (): Promise<void> => {
    const { game, home, place, player, rival, theirs } = await play(
        1,
        grass,
        wide,
        ways
      ),
      trains = (): string[] =>
        game.rules
          .process(UnitsWanted, home, [
            { cost: 40, unit: Swordman },
            { cost: 50, unit: Catapult },
            { cost: 1, unit: Gunship },
          ] as any)
          .filter((wanted) => wanted !== null)
          .map((wanted) => wanted!.unit.name);

    place(Archer, rival, 7, 3);
    game.turn.increment();
    expect(trains()).to.include('Swordman');
    expect(trains()).not.to.include('Catapult');

    new CityWalls(theirs, game.rules);
    expect(trains()).to.include('Catapult');
    place(Catapult, player, 2, 3);
    place(Catapult, player, 2, 3);
    expect(trains()).to.include('Swordman');
    // They'd take no city.
    expect(trains()).not.to.include('Gunship');
  });

  it('should train no more siege engines than it has others for', async (): Promise<void> => {
    const { game, home, place, player, rival, theirs } = await play(
        1,
        grass,
        wide,
        ways
      ),
      trained: string[] = [],
      offer = (...units: (typeof Unit)[]): (typeof Unit)[] =>
        game.rules
          .process(
            UnitsWanted,
            home,
            units.map((unit) => ({ cost: 40, unit })) as any
          )
          .filter((wanted) => wanted !== null && wanted.have < wanted.wanted)
          .map((wanted) => wanted!.unit)
          .filter((UnitType) => UnitType !== Spearman);

    place(Archer, rival, 7, 3);
    place(Archer, rival, 7, 3);
    new CityWalls(theirs, game.rules);

    for (let turn = 0; turn < 10; turn++) {
      game.turn.increment();

      const [next] = offer(Spearman, Axeman, Catapult);

      if (next !== undefined) {
        trained.push(next.name);
        place(next, player, 2, 3);
      }
    }

    // Axemen hold cities too, and it's they who go in.
    expect(trained.filter((name) => name === 'Catapult').length).to.equal(2);
    expect(trained.length).to.be.at.least(5);
    expect(trained).to.include('Axeman');
    expect(offer(Spearman, Catapult)).to.eql([]);
  });

  it('should count on nobody who has to go with settlers', async (): Promise<void> => {
    const { game, pass, place, player, rival, theirs } = await play(
        1,
        grass,
        wide,
        ways
      ),
      army = [1, 2, 3, 4].map(() => place(Swordman, player, 2, 3));

    place(Settlers, player, 2, 3);
    place(Archer, rival, 7, 3);
    place(Archer, rival, 7, 3);
    await pass();
    await pass();

    const siege = siegeOf(player, game)!;

    expect(siege.army.size).to.equal(3);
    expect(army.filter((unit) => where(unit) === '2,3').length).to.equal(1);
    expect([...siege.army].some((unit) => where(unit) === '2,3')).to.equal(
      false
    );

    for (let turn = 0; turn < 20 && !isLost(theirs, player); turn++) {
      await pass();
    }

    expect(isLost(theirs, player)).to.equal(true);
  });

  it('should leave no city to those who only explore', async (): Promise<void> => {
    const { found, game, place, player } = await play(1, grass, wide, ways);

    found(player, 2, 9);
    place(Scout, player, 2, 9);

    const army = [1, 2, 3].map(() => place(Swordman, player, 2, 9));

    expect(army.filter((unit) => canGo(unit, game)).length).to.equal(2);
  });

  it('should keep those a city needs while the enemy is at its gates', async (): Promise<void> => {
    const { at, found, game, pass, place, player, rival } = await play(
        1,
        grass,
        wide,
        ways
      ),
      city = found(player, 2, 9),
      army = [1, 2, 3, 4].map(() => place(Swordman, player, 2, 9)),
      staying = (): number =>
        army.filter((unit) => unit.tile() === city.tile()).length;

    place(Warrior, player, 2, 9);

    const raiders = [1, 2, 3, 4].map(() => place(Swordman, rival, 4, 10));

    (game as any).playerWorlds.getByPlayer(player).register(at(4, 10));
    await pass();
    expect(staying()).to.equal(4);

    // One of them only is a threat to one of those.
    raiders.slice(1).forEach((unit) => unit.destroy());
    expect(army.filter((unit) => canGo(unit, game)).length).to.equal(3);
    raiders[0].destroy();
    expect(army.filter((unit) => canGo(unit, game)).length).to.equal(4);
  });

  it('should give up when those who got there are lost and the rest cannot', async (): Promise<void> => {
    const { game, pass, place, player, rival } = await play(
        1,
        (x, y) =>
          x !== 30 && (y === 3 || (x > 18 && x < 26))
            ? new Grassland()
            : new Mountains(),
        wide,
        [
          [2, 3],
          [22, 3],
        ]
      ),
      rider = place(HorseArcher, player, 2, 3),
      army = [1, 2, 3, 4, 5].map(() => place(Swordman, player, 2, 3)),
      siege = () => siegeOf(player, game)!;
    let turn = 0;

    place(Archer, rival, 22, 3);
    place(Archer, rival, 22, 3);

    for (; turn < 30 && siege().arrived === null; turn++) {
      await pass();
    }

    expect(siege().arrived === null).to.equal(false);

    if (!rider.destroyed()) {
      rider.destroy();
    }

    const front = Math.max(...army.map((unit) => unit.tile().x()));

    [1, 2, 3, 4, 5].forEach(() => place(Longbowman, rival, front + 2, 3));

    for (; turn < 100 && siege().outside !== null; turn++) {
      await pass();
    }

    expect(siege().outside).to.equal(null);
  });

  it('should turn back when few of them are left on the way', async (): Promise<void> => {
    const { game, pass, place, player, rival } = await play(1, grass, wide, [
        [2, 3],
        [14, 3],
      ]),
      army = [1, 2, 3, 4, 5].map(() => place(Swordman, player, 2, 3));

    place(Archer, rival, 14, 3);
    await pass();
    await pass();
    expect(siegeOf(player, game)!.outside === null).to.equal(false);
    army.slice(1).forEach((unit) => unit.destroy());
    army[0].setBusy();
    army[0].setActive(true);
    await pass();
    expect(siegeOf(player, game)!.outside).to.equal(null);
  });

  it('should send nobody by themselves who cannot take it', async (): Promise<void> => {
    const { pass, place, player } = await play(1, grass, wide, ways),
      gunships = [1, 2, 3, 4].map(() => place(Gunship, player, 2, 3));

    for (let turn = 0; turn < 10; turn++) {
      await pass();
    }

    expect(new Set(gunships.map(where))).to.eql(new Set(['2,3']));
  });
});

describe('bombarding a city', (): void => {
  const bombard = (unit: Unit, to: Tile): void =>
      unit.action(
        unit.actions(to).find((action) => action instanceof BombardCity)!
      ),
    mayBombard = (unit: Unit, to: Tile): boolean =>
      unit.actions(to).some((action) => action instanceof BombardCity);

  it('should wear down what it does for those who hold it, until it is left alone', async (): Promise<void> => {
    const { at, game, place, player, rival, theirs } = await play(),
      catapult = place(Catapult, player, 4, 3),
      archer = place(Archer, rival, 5, 3),
      to = at(5, 3),
      defence = (): number => cityDefence(theirs, true, game),
      reported: number[] = [],
      again = (): void => {
        game.turn.increment();
        catapult.activate();
        catapult.moves().set(catapult.movement(), 'test');
      },
      pass = (): void => void game.rules.process(TurnStart, rival);

    game.engine.on('city:bombarded', (city, unit, left) => {
      expect(city === theirs && unit === catapult).to.equal(true);
      reported.push(left as number);
    });

    // Nothing to bring down.
    expect(mayBombard(catapult, to)).to.equal(false);
    new CityWalls(theirs, game.rules);
    expect(mayBombard(place(Swordman, player, 4, 3), to)).to.equal(false);
    expect(mayBombard(catapult, at(3, 3))).to.equal(false);

    // Eight, of which walls save half: four of fifty.
    bombard(catapult, to);
    expect(defence()).to.equal(46);
    expect(reported).to.eql([46]);
    expect(catapult.moves().value()).to.equal(0);
    expect(where(catapult)).to.equal('4,3');
    expect([archer.damage(), catapult.damage()]).to.eql([0, 0]);

    // Under fire, it doesn't mend, and then does by a twentieth of the whole a turn.
    pass();
    expect(defence()).to.equal(46);
    pass();
    expect(defence()).to.equal(48);
    again();
    bombard(catapult, to);
    expect(defence()).to.equal(44);

    // Once a turn, whatever moves it has.
    catapult.moves().set(1);
    catapult.setActive(true);
    expect(mayBombard(catapult, to)).to.equal(false);

    for (let i = 0; i < 20 && defence() > 0; i++) {
      again();
      bombard(catapult, to);
    }

    expect(defence()).to.equal(0);
    again();
    expect(mayBombard(catapult, to)).to.equal(false);

    // Nobody's walls come down in peace.
    for (let i = 0; i < 30; i++) {
      pass();
    }

    expect(defence()).to.equal(50);
    expect(mayBombard(catapult, to)).to.equal(true);
    game.interactions.register(new Peace(player, rival, game.rules));
    expect(mayBombard(catapult, to)).to.equal(false);
  });
});
