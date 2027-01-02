import { Archer, Catapult, Swordman, Warrior } from '../unit/Units';
import { BombardCity } from '../unit/BombardCity';
import { CityWalls } from '../buildings/Buildings';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { cityDefence } from '../culture/lib/defence';
import { expect } from 'chai';
import { plan } from '../diplomacy/lib/wars';
import { play as shared } from './lib/play';
import { register } from '../computer-player/registerRules';
import {
  FEWEST,
  LINGER,
  canGo,
  siegeOf,
  soldiersOf,
  soldiersWanted,
} from '../computer-player/lib/sieges';

/** A city of each of theirs on the one land, a Warrior in `player`'s, and the two at war. */
const play = async (seed = 1) => {
  const played = await shared(seed),
    { found, game, place, player, rival } = played;

  register(game);
  game.interactions.register(new Contact(player, rival, game.rules));

  const home = found(player, 1, 3),
    theirs = found(rival, 5, 3);

  place(Warrior, player, 1, 3);

  return {
    ...played,
    home,
    theirs,
    luck: (value: number): void => {
      (game as any).rng = Object.assign(() => value, game.rng);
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
